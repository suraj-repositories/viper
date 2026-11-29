import type { H3Event } from 'h3'
import { deleteCookie, getCookie, getHeader, getRequestIP, setCookie } from 'h3'
import { and, eq, gt, isNull } from 'drizzle-orm'
import { getDb, type DbExecutor } from '../db'
import { sessions, users } from '../db/schema'
import { resolveExecutor } from '../repositories/base'
import { AppError } from './error-handler'
import { generateSecureToken, hashToken } from './tokens'

export const SESSION_COOKIE_NAME = 'viper_session'

export interface SessionContext {
  sessionId: string
  userId: string
  email: string
  username: string
  status: string
}

/**
 * Creates a PostgreSQL session record and sets the HTTP-only session cookie.
 */
export async function createUserSession(
  event: H3Event,
  userId: string,
  options: { rememberMe?: boolean; tx?: DbExecutor } = {},
): Promise<string> {
  const db = resolveExecutor(options.tx)
  const config = useRuntimeConfig()
  const maxAgeDays = options.rememberMe
    ? Number(config.authRememberMeDays || 30)
    : Number(config.authSessionMaxAgeDays || 7)

  const rawToken = generateSecureToken(32)
  const tokenHash = hashToken(rawToken)
  const expiresAt = new Date(Date.now() + maxAgeDays * 24 * 60 * 60 * 1000)

  const ipAddress = getRequestIP(event, { xForwardedFor: true }) || null
  const userAgent = getHeader(event, 'user-agent') || null

  await db.insert(sessions).values({
    userId,
    tokenHash,
    ipAddress,
    userAgent,
    deviceName: parseDeviceName(userAgent),
    expiresAt,
    lastActiveAt: new Date(),
  })

  setCookie(event, SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: maxAgeDays * 24 * 60 * 60,
  })

  return rawToken
}

/**
 * Resolves the authenticated session from the request cookie, or returns null.
 */
export async function getSessionContext(event: H3Event): Promise<SessionContext | null> {
  if (event.context.authSession) {
    return event.context.authSession as SessionContext
  }

  const rawToken = getCookie(event, SESSION_COOKIE_NAME)
  if (!rawToken) return null

  const tokenHash = hashToken(rawToken)
  const db = getDb()
  const now = new Date()

  const [row] = await db
    .select({
      sessionId: sessions.id,
      userId: users.id,
      email: users.email,
      username: users.username,
      status: users.status,
    })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(
      and(eq(sessions.tokenHash, tokenHash), gt(sessions.expiresAt, now), isNull(users.deletedAt)),
    )

  if (!row || row.status === 'suspended') {
    return null
  }

  event.context.authSession = row
  return row
}

/**
 * Requires an authenticated session, throwing 401 if absent.
 */
export async function requireAuth(event: H3Event): Promise<SessionContext> {
  const ctx = await getSessionContext(event)
  if (!ctx) {
    throw new AppError({
      statusCode: 401,
      code: 'UNAUTHORIZED',
      message: 'Authentication required',
    })
  }
  return ctx
}

/**
 * Revokes the current session cookie and deletes its DB record.
 */
export async function revokeCurrentSession(event: H3Event): Promise<void> {
  const rawToken = getCookie(event, SESSION_COOKIE_NAME)
  if (rawToken) {
    const tokenHash = hashToken(rawToken)
    await getDb().delete(sessions).where(eq(sessions.tokenHash, tokenHash))
  }

  deleteCookie(event, SESSION_COOKIE_NAME, { path: '/' })
}

/**
 * Revokes all active sessions for a given user.
 */
export async function revokeAllUserSessions(event: H3Event, userId: string): Promise<void> {
  await getDb().delete(sessions).where(eq(sessions.userId, userId))
  deleteCookie(event, SESSION_COOKIE_NAME, { path: '/' })
}

function parseDeviceName(userAgent: string | null): string {
  if (!userAgent) return 'Unknown Device'
  if (/mobile|android|iphone/i.test(userAgent)) return 'Mobile Browser'
  if (/windows/i.test(userAgent)) return 'Windows Desktop'
  if (/macintosh|mac os/i.test(userAgent)) return 'macOS Desktop'
  if (/linux/i.test(userAgent)) return 'Linux Desktop'
  return 'Web Browser'
}
