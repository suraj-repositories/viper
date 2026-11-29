import type { H3Event } from 'h3'
import { eq, inArray } from 'drizzle-orm'
import { getDb } from '../db'
import { permissions, rolePermissions, roles, userRoles } from '../db/schema'
import { AppError } from './error-handler'
import { requireAuth, type SessionContext } from './session'

export interface RbacContext {
  session: SessionContext
  roles: string[]
  permissions: string[]
}

async function resolveUserRbac(event: H3Event): Promise<RbacContext> {
  if (event.context.rbacContext) {
    return event.context.rbacContext as RbacContext
  }

  const session = await requireAuth(event)
  const db = getDb()

  const userRoleRows = await db
    .select({ id: roles.id, slug: roles.slug })
    .from(userRoles)
    .innerJoin(roles, eq(userRoles.roleId, roles.id))
    .where(eq(userRoles.userId, session.userId))

  const roleSlugs = userRoleRows.map((r) => r.slug)
  const roleIds = userRoleRows.map((r) => r.id)

  let permissionSlugs: string[] = []
  if (roleIds.length > 0) {
    const permRows = await db
      .select({ slug: permissions.slug })
      .from(rolePermissions)
      .innerJoin(permissions, eq(rolePermissions.permissionId, permissions.id))
      .where(inArray(rolePermissions.roleId, roleIds))

    permissionSlugs = Array.from(new Set(permRows.map((p) => p.slug)))
  }

  const ctx: RbacContext = {
    session,
    roles: roleSlugs,
    permissions: permissionSlugs,
  }

  event.context.rbacContext = ctx
  return ctx
}

/**
 * Requires the authenticated user to hold at least one of the specified roles.
 */
export async function requireRole(event: H3Event, role: string | string[]): Promise<RbacContext> {
  const ctx = await resolveUserRbac(event)
  const required = Array.isArray(role) ? role : [role]

  if (ctx.roles.includes('super-admin')) {
    return ctx
  }

  const allowed = required.some((r) => ctx.roles.includes(r))
  if (!allowed) {
    throw new AppError({
      statusCode: 403,
      code: 'FORBIDDEN',
      message: 'You do not have the required role to perform this action.',
    })
  }

  return ctx
}

/**
 * Requires the authenticated user to hold at least one of the specified permissions.
 */
export async function requirePermission(
  event: H3Event,
  permission: string | string[],
): Promise<RbacContext> {
  const ctx = await resolveUserRbac(event)
  const required = Array.isArray(permission) ? permission : [permission]

  if (ctx.roles.includes('super-admin')) {
    return ctx
  }

  const allowed = required.some((p) => ctx.permissions.includes(p))
  if (!allowed) {
    throw new AppError({
      statusCode: 403,
      code: 'FORBIDDEN',
      message: 'You do not have permission to perform this action.',
    })
  }

  return ctx
}
