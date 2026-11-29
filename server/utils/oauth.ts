import type { H3Event } from 'h3'
import { deleteCookie, getCookie, sendRedirect, setCookie } from 'h3'
import { and, eq, isNull } from 'drizzle-orm'
import { getDb, withTransaction } from '../db'
import { oauthAccounts, roles, userPreferences, userProfiles, userRoles, users } from '../db/schema'
import { AppError } from './error-handler'
import { createUserSession, getSessionContext } from './session'
import { generateSecureToken } from './tokens'

const OAUTH_STATE_COOKIE = 'viper_oauth_state'

export interface OAuthProfile {
  provider: 'google' | 'github'
  providerAccountId: string
  email: string
  fullName: string
  avatarUrl?: string | null
  accessToken?: string | null
  refreshToken?: string | null
  expiresAt?: Date | null
}

export function issueOAuthStateCookie(event: H3Event): string {
  const state = generateSecureToken(24)
  setCookie(event, OAUTH_STATE_COOKIE, state, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 600,
  })
  return state
}

export function verifyOAuthStateCookie(event: H3Event, stateParam: string | undefined): void {
  const expected = getCookie(event, OAUTH_STATE_COOKIE)
  deleteCookie(event, OAUTH_STATE_COOKIE, { path: '/' })

  if (!expected || !stateParam || expected !== stateParam) {
    throw new AppError({
      statusCode: 400,
      code: 'OAUTH_STATE_MISMATCH',
      message: 'Invalid OAuth state parameter.',
    })
  }
}

export async function handleOAuthLogin(event: H3Event, profile: OAuthProfile) {
  const db = getDb()
  const existingSession = await getSessionContext(event)

  const userId = await withTransaction(async (tx) => {
    // 1. Check if this OAuth account is already linked
    const [existingLink] = await tx
      .select()
      .from(oauthAccounts)
      .where(
        and(
          eq(oauthAccounts.provider, profile.provider),
          eq(oauthAccounts.providerAccountId, profile.providerAccountId),
        ),
      )

    if (existingLink) {
      await tx
        .update(oauthAccounts)
        .set({
          accessToken: profile.accessToken ?? null,
          refreshToken: profile.refreshToken ?? null,
          expiresAt: profile.expiresAt ?? null,
        })
        .where(eq(oauthAccounts.id, existingLink.id))

      return existingLink.userId
    }

    // 2. If signed in, link to current user; otherwise find by email or create new user
    let targetUserId = existingSession?.userId

    if (!targetUserId) {
      const [existingUser] = await tx
        .select({ id: users.id })
        .from(users)
        .where(and(eq(users.email, profile.email.toLowerCase()), isNull(users.deletedAt)))
      targetUserId = existingUser?.id
    }

    if (!targetUserId) {
      const baseUsername = profile.email
        .split('@')[0]!
        .toLowerCase()
        .replace(/[^a-z0-9_]/g, '_')
        .slice(0, 20)
      const uniqueSuffix = generateSecureToken(3)
      const username = `${baseUsername}_${uniqueSuffix}`

      const [created] = await tx
        .insert(users)
        .values({
          email: profile.email.toLowerCase(),
          username,
          status: 'active',
          emailVerifiedAt: new Date(),
        })
        .returning({ id: users.id })

      targetUserId = created!.id

      await tx.insert(userProfiles).values({
        userId: targetUserId,
        fullName: profile.fullName,
        avatarUrl: profile.avatarUrl ?? null,
      })

      await tx.insert(userPreferences).values({
        userId: targetUserId,
      })

      const [defaultRole] = await tx.select().from(roles).where(eq(roles.slug, 'user'))
      if (defaultRole) {
        await tx.insert(userRoles).values({
          userId: targetUserId,
          roleId: defaultRole.id,
        })
      }
    }

    await tx.insert(oauthAccounts).values({
      userId: targetUserId,
      provider: profile.provider,
      providerAccountId: profile.providerAccountId,
      accessToken: profile.accessToken ?? null,
      refreshToken: profile.refreshToken ?? null,
      expiresAt: profile.expiresAt ?? null,
    })

    return targetUserId
  }, db)

  if (!existingSession) {
    await createUserSession(event, userId)
  }

  return sendRedirect(event, '/auth/oauth/callback?status=success')
}
