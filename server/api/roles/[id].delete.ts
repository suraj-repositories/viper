import { eq } from 'drizzle-orm'
import { uuidParamSchema } from '#shared/schemas/common'
import { getDb } from '../../db'
import { roles } from '../../db/schema'
import { AppError, defineSafeEventHandler } from '../../utils/error-handler'
import { requirePermission } from '../../utils/rbac'
import { sendSuccess } from '../../utils/response'
import { getValidatedParamsWithZod } from '../../utils/validation'

export default defineSafeEventHandler(async (event) => {
  await requirePermission(event, 'roles:manage')
  const { id } = getValidatedParamsWithZod(event, uuidParamSchema)
  const db = getDb()

  const [role] = await db.select().from(roles).where(eq(roles.id, id))
  if (!role) {
    throw new AppError({ statusCode: 404, code: 'ROLE_NOT_FOUND', message: 'Role not found.' })
  }

  if (role.isSystem) {
    throw new AppError({
      statusCode: 403,
      code: 'SYSTEM_ROLE_PROTECTED',
      message: 'System-defined roles cannot be deleted.',
    })
  }

  await db.delete(roles).where(eq(roles.id, id))
  return sendSuccess(event, { deleted: true }, { message: 'Role deleted.' })
})
