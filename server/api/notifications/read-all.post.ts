import { and, eq, isNull } from 'drizzle-orm'
import { getDb } from '../../db'
import { notifications } from '../../db/schema'
import { defineSafeEventHandler } from '../../utils/error-handler'
import { sendSuccess } from '../../utils/response'
import { requireAuth } from '../../utils/session'

export default defineSafeEventHandler(async (event) => {
  const session = await requireAuth(event)
  await getDb()
    .update(notifications)
    .set({ readAt: new Date() })
    .where(and(eq(notifications.userId, session.userId), isNull(notifications.readAt)))

  return sendSuccess(event, { markedAllRead: true }, { message: 'All notifications marked read.' })
})
