import { eq } from 'drizzle-orm'
import { uuidParamSchema } from '#shared/schemas/common'
import { getDb } from '../../../db'
import { userProfiles } from '../../../db/schema'
import { AppError, defineSafeEventHandler } from '../../../utils/error-handler'
import { requirePermission } from '../../../utils/rbac'
import { sendSuccess } from '../../../utils/response'
import { getValidatedParamsWithZod } from '../../../utils/validation'

export default defineSafeEventHandler(async (event) => {
  await requirePermission(event, 'users:update')
  const { id } = getValidatedParamsWithZod(event, uuidParamSchema)
  const db = getDb()

  const [updated] = await db
    .update(userProfiles)
    .set({ avatarUrl: null })
    .where(eq(userProfiles.userId, id))
    .returning({ userId: userProfiles.userId })

  if (!updated) {
    throw new AppError({ statusCode: 404, code: 'USER_NOT_FOUND', message: 'User not found.' })
  }

  return sendSuccess(event, { removed: true }, { message: 'Avatar removed.' })
})
