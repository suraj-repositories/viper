import { getRequestIP } from 'h3'
import { eq } from 'drizzle-orm'
import { uuidParamSchema } from '#shared/schemas/common'
import { updateUserSchema } from '#shared/schemas/users'
import { getDb, withTransaction } from '../../db'
import { auditLogs, userProfiles, userRoles, users } from '../../db/schema'
import { AppError, defineSafeEventHandler } from '../../utils/error-handler'
import { requirePermission } from '../../utils/rbac'
import { sendSuccess } from '../../utils/response'
import { getValidatedParamsWithZod, readValidatedBodyWithZod } from '../../utils/validation'

export default defineSafeEventHandler(async (event) => {
  const { session } = await requirePermission(event, 'users:update')
  const { id } = getValidatedParamsWithZod(event, uuidParamSchema)
  const body = await readValidatedBodyWithZod(event, updateUserSchema)
  const db = getDb()

  const [existing] = await db.select().from(users).where(eq(users.id, id))
  if (!existing) {
    throw new AppError({ statusCode: 404, code: 'USER_NOT_FOUND', message: 'User not found.' })
  }

  const ipAddress = getRequestIP(event, { xForwardedFor: true }) || null

  const updated = await withTransaction(async (tx) => {
    const userUpdates: Record<string, unknown> = {}
    if (body.email !== undefined) userUpdates.email = body.email
    if (body.username !== undefined) userUpdates.username = body.username
    if (body.status !== undefined) userUpdates.status = body.status

    if (Object.keys(userUpdates).length > 0) {
      await tx.update(users).set(userUpdates).where(eq(users.id, id))
    }

    const profileUpdates: Record<string, unknown> = {}
    if (body.fullName !== undefined) profileUpdates.fullName = body.fullName
    if (body.phone !== undefined) profileUpdates.phone = body.phone
    if (body.bio !== undefined) profileUpdates.bio = body.bio
    if (body.timezone !== undefined) profileUpdates.timezone = body.timezone
    if (body.language !== undefined) profileUpdates.language = body.language

    if (Object.keys(profileUpdates).length > 0) {
      await tx.update(userProfiles).set(profileUpdates).where(eq(userProfiles.userId, id))
    }

    if (body.roleIds !== undefined) {
      await tx.delete(userRoles).where(eq(userRoles.userId, id))
      if (body.roleIds.length > 0) {
        await tx.insert(userRoles).values(
          body.roleIds.map((roleId) => ({
            userId: id,
            roleId,
          })),
        )
      }
    }

    await tx.insert(auditLogs).values({
      actorId: session.userId,
      action: 'user.updated',
      resource: 'user',
      resourceId: id,
      metadata: { fields: Object.keys(body) },
      ipAddress,
    })

    const [fresh] = await tx
      .select({
        id: users.id,
        email: users.email,
        username: users.username,
        status: users.status,
      })
      .from(users)
      .where(eq(users.id, id))

    return fresh
  })

  return sendSuccess(event, updated, { message: 'User updated.' })
})
