import { asc } from 'drizzle-orm'
import { getDb } from '../../db'
import { permissions, rolePermissions } from '../../db/schema'
import { defineSafeEventHandler } from '../../utils/error-handler'
import { requirePermission } from '../../utils/rbac'
import { sendSuccess } from '../../utils/response'

export default defineSafeEventHandler(async (event) => {
  await requirePermission(event, ['permissions:read', 'roles:read'])
  const db = getDb()

  const allPermissions = await db
    .select()
    .from(permissions)
    .orderBy(asc(permissions.module), asc(permissions.name))

  const roleMappings = await db.select().from(rolePermissions)

  return sendSuccess(event, {
    permissions: allPermissions,
    roleMappings,
  })
})
