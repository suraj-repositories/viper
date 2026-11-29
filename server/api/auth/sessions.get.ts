import { desc, eq, gt, and } from 'drizzle-orm'
import { getDb } from '../../db'
import { sessions } from '../../db/schema'
import { defineSafeEventHandler } from '../../utils/error-handler'
import { sendSuccess } from '../../utils/response'
import { requireAuth } from '../../utils/session'

export default defineSafeEventHandler(async (event) => {
  const session = await requireAuth(event)
  const db = getDb()

  const rows = await db
    .select({
      id: sessions.id,
      ipAddress: sessions.ipAddress,
      userAgent: sessions.userAgent,
      deviceName: sessions.deviceName,
      lastActiveAt: sessions.lastActiveAt,
      expiresAt: sessions.expiresAt,
      createdAt: sessions.createdAt,
    })
    .from(sessions)
    .where(and(eq(sessions.userId, session.userId), gt(sessions.expiresAt, new Date())))
    .orderBy(desc(sessions.lastActiveAt))

  const mapped = rows.map((row) => ({
    ...row,
    isCurrent: row.id === session.sessionId,
  }))

  return sendSuccess(event, mapped)
})
