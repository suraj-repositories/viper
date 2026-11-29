import { getRequestIP } from 'h3'
import { inArray } from 'drizzle-orm'
import { bulkUsersSchema } from '#shared/schemas/users'
import { withTransaction } from '../../db'
import { auditLogs, sessions, userRoles, users } from '../../db/schema'
import { AppError, defineSafeEventHandler } from '../../utils/error-handler'
import { requirePermission } from '../../utils/rbac'
import { sendSuccess } from '../../utils/response'
import { readValidatedBodyWithZod } from '../../utils/validation'

export default defineSafeEventHandler(async (event) => {
  const { session } = await requirePermission(event, 'users:update')
  const body = await readValidatedBodyWithZod(event, bulkUsersSchema)
  const targetIds = body.userIds.filter((id) => id !== session.userId)

  if (targetIds.length === 0) {
    throw new AppError({
      statusCode: 400,
      code: 'NO_VALID_TARGETS',
      message: 'No valid target users selected.',
    })
  }

  if (body.action === 'assignRole' && !body.roleId) {
    throw new AppError({
      statusCode: 400,
      code: 'ROLE_REQUIRED',
      message: 'roleId is required for assignRole.',
    })
  }

  const ipAddress = getRequestIP(event, { xForwardedFor: true }) || null

  await withTransaction(async (tx) => {
    if (body.action === 'activate') {
      await tx.update(users).set({ status: 'active' }).where(inArray(users.id, targetIds))
    } else if (body.action === 'suspend') {
      await tx.update(users).set({ status: 'suspended' }).where(inArray(users.id, targetIds))
      await tx.delete(sessions).where(inArray(sessions.userId, targetIds))
    } else if (body.action === 'delete') {
      await tx
        .update(users)
        .set({ deletedAt: new Date(), status: 'suspended' })
        .where(inArray(users.id, targetIds))
      await tx.delete(sessions).where(inArray(sessions.userId, targetIds))
    } else if (body.action === 'assignRole' && body.roleId) {
      await tx
        .insert(userRoles)
        .values(targetIds.map((userId) => ({ userId, roleId: body.roleId! })))
        .onConflictDoNothing()
    }

    await tx.insert(auditLogs).values({
      actorId: session.userId,
      action: `user.bulk.${body.action}`,
      resource: 'user',
      metadata: { count: targetIds.length, userIds: targetIds },
      ipAddress,
    })
  })

  return sendSuccess(event, { affected: targetIds.length }, { message: 'Bulk action completed.' })
})
