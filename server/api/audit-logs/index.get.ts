import { and, desc, eq, gte, ilike, lte, or, type SQL } from 'drizzle-orm'
import { z } from 'zod'
import { paginationSchema } from '#shared/schemas/common'
import { getDb } from '../../db'
import { auditLogs, users } from '../../db/schema'
import { countRows, getPaginationOffset } from '../../repositories/base'
import { defineSafeEventHandler } from '../../utils/error-handler'
import { requirePermission } from '../../utils/rbac'
import { sendSuccess } from '../../utils/response'
import { getValidatedQueryWithZod } from '../../utils/validation'

const auditQuerySchema = paginationSchema.extend({
  actorId: z.string().uuid().optional(),
  action: z.string().trim().optional(),
  resource: z.string().trim().optional(),
  from: z.string().trim().optional(),
  to: z.string().trim().optional(),
})

export default defineSafeEventHandler(async (event) => {
  await requirePermission(event, 'audit:read')
  const query = getValidatedQueryWithZod(event, auditQuerySchema)
  const { limit, offset, toMeta } = getPaginationOffset(query.page, query.limit)
  const db = getDb()

  const conditions: SQL[] = []
  if (query.actorId) conditions.push(eq(auditLogs.actorId, query.actorId))
  if (query.action) conditions.push(ilike(auditLogs.action, `%${query.action}%`))
  if (query.resource) conditions.push(eq(auditLogs.resource, query.resource))
  if (query.from) conditions.push(gte(auditLogs.createdAt, new Date(query.from)))
  if (query.to) conditions.push(lte(auditLogs.createdAt, new Date(query.to)))
  if (query.search) {
    const pattern = `%${query.search}%`
    conditions.push(
      or(
        ilike(auditLogs.action, pattern),
        ilike(auditLogs.resource, pattern),
        ilike(users.email, pattern),
      )!,
    )
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined

  const [countResult] = await db
    .select({ count: countRows })
    .from(auditLogs)
    .leftJoin(users, eq(auditLogs.actorId, users.id))
    .where(whereClause)

  const items = await db
    .select({
      id: auditLogs.id,
      actorId: auditLogs.actorId,
      actorEmail: users.email,
      actorUsername: users.username,
      action: auditLogs.action,
      resource: auditLogs.resource,
      resourceId: auditLogs.resourceId,
      metadata: auditLogs.metadata,
      ipAddress: auditLogs.ipAddress,
      createdAt: auditLogs.createdAt,
    })
    .from(auditLogs)
    .leftJoin(users, eq(auditLogs.actorId, users.id))
    .where(whereClause)
    .orderBy(desc(auditLogs.createdAt))
    .limit(limit)
    .offset(offset)

  return sendSuccess(event, items, { meta: toMeta(countResult?.count ?? 0) })
})
