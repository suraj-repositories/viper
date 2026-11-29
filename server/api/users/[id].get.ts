import { desc, eq, gt, and } from 'drizzle-orm'
import { uuidParamSchema } from '#shared/schemas/common'
import { getDb } from '../../db'
import { auditLogs, roles, sessions, userProfiles, userRoles, users } from '../../db/schema'
import { AppError, defineSafeEventHandler } from '../../utils/error-handler'
import { requirePermission } from '../../utils/rbac'
import { sendSuccess } from '../../utils/response'
import { getValidatedParamsWithZod } from '../../utils/validation'

export default defineSafeEventHandler(async (event) => {
  await requirePermission(event, 'users:read')
  const { id } = getValidatedParamsWithZod(event, uuidParamSchema)
  const db = getDb()

  const [user] = await db
    .select({
      id: users.id,
      email: users.email,
      username: users.username,
      status: users.status,
      emailVerifiedAt: users.emailVerifiedAt,
      deletedAt: users.deletedAt,
      createdAt: users.createdAt,
      updatedAt: users.updatedAt,
    })
    .from(users)
    .where(eq(users.id, id))

  if (!user) {
    throw new AppError({ statusCode: 404, code: 'USER_NOT_FOUND', message: 'User not found.' })
  }

  const [profile] = await db.select().from(userProfiles).where(eq(userProfiles.userId, id))

  const assignedRoles = await db
    .select({
      id: roles.id,
      name: roles.name,
      slug: roles.slug,
    })
    .from(userRoles)
    .innerJoin(roles, eq(userRoles.roleId, roles.id))
    .where(eq(userRoles.userId, id))

  const activeSessions = await db
    .select({
      id: sessions.id,
      ipAddress: sessions.ipAddress,
      deviceName: sessions.deviceName,
      lastActiveAt: sessions.lastActiveAt,
      createdAt: sessions.createdAt,
    })
    .from(sessions)
    .where(and(eq(sessions.userId, id), gt(sessions.expiresAt, new Date())))
    .orderBy(desc(sessions.lastActiveAt))

  const recentActivity = await db
    .select({
      id: auditLogs.id,
      action: auditLogs.action,
      resource: auditLogs.resource,
      resourceId: auditLogs.resourceId,
      createdAt: auditLogs.createdAt,
    })
    .from(auditLogs)
    .where(eq(auditLogs.actorId, id))
    .orderBy(desc(auditLogs.createdAt))
    .limit(10)

  return sendSuccess(event, {
    user,
    profile: profile ?? null,
    roles: assignedRoles,
    sessions: activeSessions,
    recentActivity,
  })
})
