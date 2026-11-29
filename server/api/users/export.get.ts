import { setHeader } from 'h3'
import { and, desc, eq, ilike, isNull, or, type SQL } from 'drizzle-orm'
import { userListQuerySchema } from '#shared/schemas/users'
import { getDb } from '../../db'
import { userProfiles, users } from '../../db/schema'
import { defineSafeEventHandler } from '../../utils/error-handler'
import { requirePermission } from '../../utils/rbac'
import { getValidatedQueryWithZod } from '../../utils/validation'

function escapeCsv(raw: unknown): string {
  const str = raw == null ? '' : String(raw)
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str
  return `"${safe.replace(/"/g, '""')}"`
}

export default defineSafeEventHandler(async (event) => {
  await requirePermission(event, 'users:read')
  const query = getValidatedQueryWithZod(event, userListQuerySchema)
  const db = getDb()

  const conditions: SQL[] = []
  if (!query.includeDeleted) conditions.push(isNull(users.deletedAt))
  if (query.status) conditions.push(eq(users.status, query.status))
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

  const rows = await db
    .select({
      id: users.id,
      email: users.email,
      username: users.username,
      fullName: userProfiles.fullName,
      status: users.status,
      createdAt: users.createdAt,
    })
    .from(users)
    .leftJoin(userProfiles, eq(users.id, userProfiles.userId))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(users.createdAt))

  const header = ['ID', 'Email', 'Username', 'Full Name', 'Status', 'Created At']
    .map(escapeCsv)
    .join(',')

  const lines = rows.map((r) =>
    [r.id, r.email, r.username, r.fullName ?? '', r.status, r.createdAt.toISOString()]
      .map(escapeCsv)
      .join(','),
  )

  setHeader(event, 'Content-Type', 'text/csv; charset=utf-8')
  setHeader(event, 'Content-Disposition', 'attachment; filename="viper-users.csv"')

  return [header, ...lines].join('\n')
})
