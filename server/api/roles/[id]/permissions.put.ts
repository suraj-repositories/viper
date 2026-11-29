import { eq } from 'drizzle-orm'
import { uuidParamSchema } from '#shared/schemas/common'
import { syncRolePermissionsSchema } from '#shared/schemas/rbac'
import { getDb, withTransaction } from '../../../db'
import { rolePermissions, roles } from '../../../db/schema'
import { AppError, defineSafeEventHandler } from '../../../utils/error-handler'
import { requirePermission } from '../../../utils/rbac'
import { sendSuccess } from '../../../utils/response'
import { getValidatedParamsWithZod, readValidatedBodyWithZod } from '../../../utils/validation'

export default defineSafeEventHandler(async (event) => {
  await requirePermission(event, 'roles:manage')
  const { id } = getValidatedParamsWithZod(event, uuidParamSchema)
  const body = await readValidatedBodyWithZod(event, syncRolePermissionsSchema)
  const db = getDb()

  const [role] = await db.select().from(roles).where(eq(roles.id, id))
  if (!role) {
    throw new AppError({ statusCode: 404, code: 'ROLE_NOT_FOUND', message: 'Role not found.' })
  }

  await withTransaction(async (tx) => {
    await tx.delete(rolePermissions).where(eq(rolePermissions.roleId, id))
    if (body.permissionIds.length > 0) {
      await tx.insert(rolePermissions).values(
        body.permissionIds.map((permissionId) => ({
          roleId: id,
          permissionId,
        })),
      )
    }
  })

  return sendSuccess(
    event,
    { roleId: id, permissionIds: body.permissionIds },
    { message: 'Role permissions updated.' },
  )
})
