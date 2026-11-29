import { eq } from 'drizzle-orm'
import { getDb, withTransaction } from '../../db'
import { sessions, users } from '../../db/schema'
import { defineSafeEventHandler } from '../../utils/error-handler'
import { sendSuccess } from '../../utils/response'
import { requireAuth, revokeAllUserSessions } from '../../utils/session'

export default defineSafeEventHandler(async (event) => {
  const session = await requireAuth(event)

  await withTransaction(async (tx) => {
    await tx.update(users).set({ status: 'suspended' }).where(eq(users.id, session.userId))
    await tx.delete(sessions).where(eq(sessions.userId, session.userId))
  })

  await revokeAllUserSessions(event, session.userId)
  return sendSuccess(event, { deactivated: true }, { message: 'Account deactivated.' })
})
