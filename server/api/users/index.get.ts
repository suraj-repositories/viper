import { and, eq, ilike, inArray, isNull, or, type SQL } from 'drizzle-orm'
import { userListQuerySchema } from '#shared/schemas/users'
import { getDb } from '../../db'
import { roles, userProfiles, userRoles, users } from '../../db/schema'
import { countRows, getPaginationOffset, resolveSortOrder } from '../../repositories/base'
import { defineSafeEventHandler } from '../../utils/error-handler'
import { requirePermission } from '../../utils/rbac'
import { sendSuccess } from '../../utils/response'
import { getValidatedQueryWithZod } from '../../utils/validation'

export default defineSafeEventHandler(async (event) => {
  await requirePermission(event, 'users:read')
  const query = getValidatedQueryWithZod(event, userListQuerySchema)
  const { limit, offset, toMeta } = getPaginationOffset(query.page, query.limit)
  const db = getDb()

  const conditions: SQL[] = []

  if (!query.includeDeleted) {
    conditions.push(isNull(users.deletedAt))
  }

  if (query.status) {
    conditions.push(eq(users.status, query.status))
  }

  if (query.search) {
    const pattern = `%${query.search}%`
    conditions.push(
      or(
        ilike(users.email, pattern),
        ilike(users.username, pattern),
        ilike(userProfiles.fullName, pattern),
      )!,
    )
  }

  if (query.role) {
    const [roleRow] = await db
      .select({ id: roles.id })
      .from(roles)
      .where(eq(roles.slug, query.role))

    if (!roleRow) {
      return sendSuccess(event, [], { meta: toMeta(0) })
    }

    const roleUsers = await db
      .select({ userId: userRoles.userId })
      .from(userRoles)
      .where(eq(userRoles.roleId, roleRow.id))

    const ids = roleUsers.map((r) => r.userId)
    if (ids.length === 0) {
      return sendSuccess(event, [], { meta: toMeta(0) })
    }
    conditions.push(inArray(users.id, ids))
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined

  const sortColumn =
    query.sortBy === 'email'
      ? users.email
      : query.sortBy === 'username'
        ? users.username
        : query.sortBy === 'status'
          ? users.status
          : users.createdAt

  const [countResult] = await db
    .select({ count: countRows })
    .from(users)
    .leftJoin(userProfiles, eq(users.id, userProfiles.userId))
    .where(whereClause)

  const rows = await db
    .select({
      id: users.id,
      email: users.email,
      username: users.username,
      status: users.status,
      emailVerifiedAt: users.emailVerifiedAt,
      deletedAt: users.deletedAt,
      createdAt: users.createdAt,
      fullName: userProfiles.fullName,
      avatarUrl: userProfiles.avatarUrl,
    })
    .from(users)
    .leftJoin(userProfiles, eq(users.id, userProfiles.userId))
    .where(whereClause)
    .orderBy(resolveSortOrder(sortColumn, query.sortOrder))
    .limit(limit)
    .offset(offset)

  const userIds = rows.map((r) => r.id)
  const rolesByUser = new Map<string, Array<{ id: string; name: string; slug: string }>>()

  if (userIds.length > 0) {
    const roleRows = await db
      .select({
        userId: userRoles.userId,
        id: roles.id,
        name: roles.name,
        slug: roles.slug,
      })
      .from(userRoles)
      .innerJoin(roles, eq(userRoles.roleId, roles.id))
      .where(inArray(userRoles.userId, userIds))

    for (const r of roleRows) {
      const list = rolesByUser.get(r.userId) ?? []
      list.push({ id: r.id, name: r.name, slug: r.slug })
      rolesByUser.set(r.userId, list)
    }
  }

  const items = rows.map((row) => ({
    ...row,
    roles: rolesByUser.get(row.id) ?? [],
  }))

  return sendSuccess(event, items, { meta: toMeta(countResult?.count ?? 0) })
})
