import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { uuidParamSchema } from '#shared/schemas/common'
import { getDb } from '../../../db'
import { userProfiles } from '../../../db/schema'
import { AppError, defineSafeEventHandler } from '../../../utils/error-handler'
import { requirePermission } from '../../../utils/rbac'
import { sendSuccess } from '../../../utils/response'
import { validateImageDataUrl } from '../../../utils/upload'
import { getValidatedParamsWithZod, readValidatedBodyWithZod } from '../../../utils/validation'

const avatarPayloadSchema = z.object({
  avatarUrl: z
    .string()
    .min(1)
    .max(500_000)
    .refine(
      (val) => val.startsWith('data:image/') || val.startsWith('https://'),
      'Avatar must be a valid image data URL or HTTPS URL',
    ),
})

export default defineSafeEventHandler(async (event) => {
  await requirePermission(event, 'users:update')
  const { id } = getValidatedParamsWithZod(event, uuidParamSchema)
  const body = await readValidatedBodyWithZod(event, avatarPayloadSchema)
  validateImageDataUrl(body.avatarUrl)
  const db = getDb()

  const [updated] = await db
    .update(userProfiles)
    .set({ avatarUrl: body.avatarUrl })
    .where(eq(userProfiles.userId, id))
    .returning({ userId: userProfiles.userId, avatarUrl: userProfiles.avatarUrl })

  if (!updated) {
    throw new AppError({ statusCode: 404, code: 'USER_NOT_FOUND', message: 'User not found.' })
  }

  return sendSuccess(event, updated, { message: 'Avatar updated.' })
})
