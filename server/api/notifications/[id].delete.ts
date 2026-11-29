import { and, eq } from 'drizzle-orm'
import { uuidParamSchema } from '#shared/schemas/common'
import { getDb } from '../../db'
import { notifications } from '../../db/schema'
import { AppError, defineSafeEventHandler } from '../../utils/error-handler'
import { sendSuccess } from '../../utils/response'
import { requireAuth } from '../../utils/session'
import { getValidatedParamsWithZod } from '../../utils/validation'

export default defineSafeEventHandler(async (event) => {
  const session = await requireAuth(event)
  const { id } = getValidatedParamsWithZod(event, uuidParamSchema)

  const [deleted] = await getDb()
    .delete(notifications)
    .where(and(eq(notifications.id, id), eq(notifications.userId, session.userId)))
    .returning({ id: notifications.id })

  if (!deleted) {
    throw new AppError({
      statusCode: 404,
      code: 'NOTIFICATION_NOT_FOUND',
      message: 'Notification not found.',
    })
  }

  return sendSuccess(event, { deleted: true })
})
