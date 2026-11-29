import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { emailSchema } from '#shared/schemas/common'
import { getDb, withTransaction } from '../../../db'
import { userProfiles, users } from '../../../db/schema'
import { defineSafeEventHandler } from '../../../utils/error-handler'
import { sendSuccess } from '../../../utils/response'
import { requireAuth } from '../../../utils/session'
import { readValidatedBodyWithZod } from '../../../utils/validation'

const updateOwnProfileSchema = z.object({
  email: emailSchema.optional(),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .min(3)
    .max(32)
    .regex(/^[a-z0-9_]+$/)
    .optional(),
  fullName: z.string().trim().min(2).max(120).optional(),
  avatarUrl: z.string().max(500_000).nullable().optional(),
  phone: z.string().trim().max(32).nullable().optional(),
  bio: z.string().trim().max(500).nullable().optional(),
  timezone: z.string().trim().max(64).optional(),
  language: z.string().trim().max(16).optional(),
})

export default defineSafeEventHandler(async (event) => {
  const session = await requireAuth(event)
  const body = await readValidatedBodyWithZod(event, updateOwnProfileSchema)

  await withTransaction(async (tx) => {
    const userUpdates: Record<string, unknown> = {}
    if (body.email !== undefined) userUpdates.email = body.email
    if (body.username !== undefined) userUpdates.username = body.username

    if (Object.keys(userUpdates).length > 0) {
      await tx.update(users).set(userUpdates).where(eq(users.id, session.userId))
    }

    const profileUpdates: Record<string, unknown> = {}
    if (body.fullName !== undefined) profileUpdates.fullName = body.fullName
    if (body.avatarUrl !== undefined) profileUpdates.avatarUrl = body.avatarUrl
    if (body.phone !== undefined) profileUpdates.phone = body.phone
    if (body.bio !== undefined) profileUpdates.bio = body.bio
    if (body.timezone !== undefined) profileUpdates.timezone = body.timezone
    if (body.language !== undefined) profileUpdates.language = body.language

    if (Object.keys(profileUpdates).length > 0) {
      await tx
        .update(userProfiles)
        .set(profileUpdates)
        .where(eq(userProfiles.userId, session.userId))
    }
  })

  const db = getDb()
  const [profile] = await db
    .select()
    .from(userProfiles)
    .where(eq(userProfiles.userId, session.userId))

  return sendSuccess(event, profile, { message: 'Profile updated.' })
})
