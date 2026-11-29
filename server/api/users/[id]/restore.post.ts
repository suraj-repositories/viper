import { getRequestIP } from 'h3'
import { eq } from 'drizzle-orm'
import { uuidParamSchema } from '#shared/schemas/common'
import { getDb, withTransaction } from '../../../db'
import { auditLogs, users } from '../../../db/schema'
import { AppError, defineSafeEventHandler } from '../../../utils/error-handler'
import { requirePermission } from '../../../utils/rbac'
import { sendSuccess } from '../../../utils/response'
import { getValidatedParamsWithZod } from '../../../utils/validation'

export default defineSafeEventHandler(async (event) => {
  const { session } = await requirePermission(event, 'users:delete')
  const { id } = getValidatedParamsWithZod(event, uuidParamSchema)
  const db = getDb()

  const [existing] = await db.select().from(users).where(eq(users.id, id))
  if (!existing) {
    throw new AppError({ statusCode: 404, code: 'USER_NOT_FOUND', message: 'User not found.' })
  }

  const ipAddress = getRequestIP(event, { xForwardedFor: true }) || null

  await withTransaction(async (tx) => {
    await tx.update(users).set({ deletedAt: null, status: 'active' }).where(eq(users.id, id))

    await tx.insert(auditLogs).values({
      actorId: session.userId,
      action: 'user.restored',
      resource: 'user',
      resourceId: id,
      ipAddress,
    })
  })

  return sendSuccess(event, { restored: true }, { message: 'User restored.' })
})
