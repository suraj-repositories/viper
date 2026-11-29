import { defineEventHandler, getCookie, setCookie } from 'h3'
import { and, eq, gt, isNull } from 'drizzle-orm'
import { getDb } from '../db'
import { sessions, users } from '../db/schema'
import { SESSION_COOKIE_NAME } from '../utils/session'
import { hashToken } from '../utils/tokens'

/**
 * Resolves the active session on incoming requests and performs sliding expiration rotation
 * when the session is past 50% of its configured lifetime.
 */
export default defineEventHandler(async (event) => {
  const rawToken = getCookie(event, SESSION_COOKIE_NAME)
  if (!rawToken) return

  const tokenHash = hashToken(rawToken)
  const db = getDb()
  const now = new Date()

  const [row] = await db
    .select({
      sessionId: sessions.id,
      expiresAt: sessions.expiresAt,
      lastActiveAt: sessions.lastActiveAt,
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
    return
  }

  event.context.authSession = {
    sessionId: row.sessionId,
    userId: row.userId,
    email: row.email,
    username: row.username,
    status: row.status,
  }

  // Sliding rotation: refresh lastActiveAt & extend expiry if < 3.5 days remaining
  const remainingMs = row.expiresAt.getTime() - now.getTime()
  const maxAgeDays = Number(useRuntimeConfig().authSessionMaxAgeDays || 7)
  const halfWindowMs = (maxAgeDays * 24 * 60 * 60 * 1000) / 2

  if (remainingMs < halfWindowMs) {
    const newExpiresAt = new Date(now.getTime() + maxAgeDays * 24 * 60 * 60 * 1000)
    await db
      .update(sessions)
      .set({ lastActiveAt: now, expiresAt: newExpiresAt })
      .where(eq(sessions.id, row.sessionId))

    setCookie(event, SESSION_COOKIE_NAME, rawToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: maxAgeDays * 24 * 60 * 60,
    })
  } else if (now.getTime() - row.lastActiveAt.getTime() > 5 * 60 * 1000) {
    await db.update(sessions).set({ lastActiveAt: now }).where(eq(sessions.id, row.sessionId))
  }
})
