import { getRequestIP } from 'h3'
import { eq } from 'drizzle-orm'
import { uuidParamSchema } from '#shared/schemas/common'
import { updateUserStatusSchema } from '#shared/schemas/users'
import { getDb, withTransaction } from '../../../db'
import { auditLogs, sessions, users } from '../../../db/schema'
import { AppError, defineSafeEventHandler } from '../../../utils/error-handler'
import { requirePermission } from '../../../utils/rbac'
import { sendSuccess } from '../../../utils/response'
import { getValidatedParamsWithZod, readValidatedBodyWithZod } from '../../../utils/validation'

export default defineSafeEventHandler(async (event) => {
  const { session } = await requirePermission(event, 'users:update')
  const { id } = getValidatedParamsWithZod(event, uuidParamSchema)
  const body = await readValidatedBodyWithZod(event, updateUserStatusSchema)

  if (id === session.userId && body.status === 'suspended') {
    throw new AppError({
      statusCode: 400,
      code: 'SELF_SUSPEND_FORBIDDEN',
      message: 'You cannot suspend your own account.',
    })
  }

  const db = getDb()
  const [existing] = await db.select().from(users).where(eq(users.id, id))
  if (!existing) {
    throw new AppError({ statusCode: 404, code: 'USER_NOT_FOUND', message: 'User not found.' })
  }

  const ipAddress = getRequestIP(event, { xForwardedFor: true }) || null

  await withTransaction(async (tx) => {
    await tx.update(users).set({ status: body.status }).where(eq(users.id, id))

    if (body.status === 'suspended') {
      await tx.delete(sessions).where(eq(sessions.userId, id))
    }

    await tx.insert(auditLogs).values({
      actorId: session.userId,
      action: `user.status.${body.status}`,
      resource: 'user',
      resourceId: id,
      metadata: { previousStatus: existing.status, newStatus: body.status },
      ipAddress,
    })
  })

  return sendSuccess(
    event,
    { id, status: body.status },
    { message: `User status set to ${body.status}.` },
  )
})
