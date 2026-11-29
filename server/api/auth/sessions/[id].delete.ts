import { and, eq } from 'drizzle-orm'
import { uuidParamSchema } from '#shared/schemas/common'
import { getDb } from '../../../db'
import { sessions } from '../../../db/schema'
import { AppError, defineSafeEventHandler } from '../../../utils/error-handler'
import { sendSuccess } from '../../../utils/response'
import { requireAuth } from '../../../utils/session'
import { getValidatedParamsWithZod } from '../../../utils/validation'

export default defineSafeEventHandler(async (event) => {
  const session = await requireAuth(event)
  const { id } = getValidatedParamsWithZod(event, uuidParamSchema)
  const db = getDb()

  const [deleted] = await db
    .delete(sessions)
    .where(and(eq(sessions.id, id), eq(sessions.userId, session.userId)))
    .returning({ id: sessions.id })

  if (!deleted) {
    throw new AppError({
      statusCode: 404,
      code: 'SESSION_NOT_FOUND',
      message: 'Session not found.',
    })
  }

  return sendSuccess(event, { revoked: true }, { message: 'Session revoked.' })
})
