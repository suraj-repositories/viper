import { asc, eq } from 'drizzle-orm'
import { getDb } from '../../db'
import { rolePermissions, roles, userRoles } from '../../db/schema'
import { countRows } from '../../repositories/base'
import { defineSafeEventHandler } from '../../utils/error-handler'
import { requirePermission } from '../../utils/rbac'
import { sendSuccess } from '../../utils/response'

export default defineSafeEventHandler(async (event) => {
  await requirePermission(event, 'roles:read')
  const db = getDb()

  const allRoles = await db.select().from(roles).orderBy(asc(roles.createdAt))
  const memberCounts = await db
    .select({ roleId: userRoles.roleId, count: countRows })
    .from(userRoles)
    .groupBy(userRoles.roleId)

  const permCounts = await db
    .select({ roleId: rolePermissions.roleId, count: countRows })
    .from(rolePermissions)
    .groupBy(rolePermissions.roleId)

  const memberCountMap = new Map(memberCounts.map((m) => [m.roleId, m.count]))
  const permCountMap = new Map(permCounts.map((p) => [p.roleId, p.count]))

  const items = allRoles.map((role) => ({
    ...role,
    userCount: memberCountMap.get(role.id) ?? 0,
    permissionCount: permCountMap.get(role.id) ?? 0,
  }))

  return sendSuccess(event, items)
})
