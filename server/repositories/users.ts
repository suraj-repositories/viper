import { and, eq, inArray, isNull } from 'drizzle-orm'
import type { DbExecutor } from '../db'
import {
  permissions,
  rolePermissions,
  roles,
  twoFactorAuth,
  userPreferences,
  userProfiles,
  userRoles,
  users,
} from '../db/schema'
import { resolveExecutor } from './base'

export async function getAuthUserHydration(userId: string, executor?: DbExecutor) {
  const db = resolveExecutor(executor)

  const [user] = await db
    .select({
      id: users.id,
      email: users.email,
      username: users.username,
      status: users.status,
      emailVerifiedAt: users.emailVerifiedAt,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(and(eq(users.id, userId), isNull(users.deletedAt)))

  if (!user) return null

  const [profile] = await db.select().from(userProfiles).where(eq(userProfiles.userId, userId))
  const [preferences] = await db
    .select()
    .from(userPreferences)
    .where(eq(userPreferences.userId, userId))
  const [totp] = await db
    .select({ enabled: twoFactorAuth.enabled })
    .from(twoFactorAuth)
    .where(eq(twoFactorAuth.userId, userId))

  const userRoleRows = await db
    .select({
      id: roles.id,
      name: roles.name,
      slug: roles.slug,
    })
    .from(userRoles)
    .innerJoin(roles, eq(userRoles.roleId, roles.id))
    .where(eq(userRoles.userId, userId))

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

  return {
    user: {
      ...user,
      twoFactorEnabled: totp?.enabled ?? false,
    },
    profile: profile ?? null,
    roles: userRoleRows.map((r) => r.slug),
    roleDetails: userRoleRows,
    permissions: permissionSlugs,
    preferences: preferences ?? null,
  }
}
