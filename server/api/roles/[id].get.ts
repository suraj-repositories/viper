import { eq } from 'drizzle-orm'
import { uuidParamSchema } from '#shared/schemas/common'
import { getDb } from '../../db'
import { permissions, rolePermissions, roles } from '../../db/schema'
import { AppError, defineSafeEventHandler } from '../../utils/error-handler'
import { requirePermission } from '../../utils/rbac'
import { sendSuccess } from '../../utils/response'
import { getValidatedParamsWithZod } from '../../utils/validation'

export default defineSafeEventHandler(async (event) => {
  await requirePermission(event, 'roles:read')
  const { id } = getValidatedParamsWithZod(event, uuidParamSchema)
  const db = getDb()

  const [role] = await db.select().from(roles).where(eq(roles.id, id))
  if (!role) {
    throw new AppError({ statusCode: 404, code: 'ROLE_NOT_FOUND', message: 'Role not found.' })
  }

  const assignedPerms = await db
    .select({
      id: permissions.id,
      name: permissions.name,
      slug: permissions.slug,
      module: permissions.module,
    })
    .from(rolePermissions)
    .innerJoin(permissions, eq(rolePermissions.permissionId, permissions.id))
    .where(eq(rolePermissions.roleId, id))

  return sendSuccess(event, {
    ...role,
    permissions: assignedPerms,
    permissionIds: assignedPerms.map((p) => p.id),
  })
})
