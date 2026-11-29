import { getQuery, setHeader } from 'h3'
import { desc, eq } from 'drizzle-orm'
import { getDb } from '../../db'
import { auditLogs, users } from '../../db/schema'
import { defineSafeEventHandler } from '../../utils/error-handler'
import { requirePermission } from '../../utils/rbac'

function escapeCsv(raw: unknown): string {
  const str = raw == null ? '' : String(raw)
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str
  return `"${safe.replace(/"/g, '""')}"`
}

export default defineSafeEventHandler(async (event) => {
  await requirePermission(event, 'audit:export')
  const query = getQuery(event)
  const format = query.format === 'json' ? 'json' : 'csv'

  const rows = await getDb()
    .select({
      id: auditLogs.id,
      actorEmail: users.email,
      action: auditLogs.action,
      resource: auditLogs.resource,
      resourceId: auditLogs.resourceId,
      ipAddress: auditLogs.ipAddress,
      metadata: auditLogs.metadata,
      createdAt: auditLogs.createdAt,
    })
    .from(auditLogs)
    .leftJoin(users, eq(auditLogs.actorId, users.id))
    .orderBy(desc(auditLogs.createdAt))
    .limit(1000)

  if (format === 'json') {
    setHeader(event, 'Content-Type', 'application/json; charset=utf-8')
    setHeader(event, 'Content-Disposition', 'attachment; filename="viper-audit-logs.json"')
    return JSON.stringify(rows, null, 2)
  }

  const header = ['ID', 'Actor', 'Action', 'Resource', 'Resource ID', 'IP', 'Created At']
    .map(escapeCsv)
    .join(',')

  const lines = rows.map((r) =>
    [
      r.id,
      r.actorEmail ?? 'System',
      r.action,
      r.resource,
      r.resourceId ?? '',
      r.ipAddress ?? '',
      r.createdAt.toISOString(),
    ]
      .map(escapeCsv)
      .join(','),
  )

  setHeader(event, 'Content-Type', 'text/csv; charset=utf-8')
  setHeader(event, 'Content-Disposition', 'attachment; filename="viper-audit-logs.csv"')
  return [header, ...lines].join('\n')
})
