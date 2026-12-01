import { and, desc, eq, isNull, type SQL } from 'drizzle-orm'
import { z } from 'zod'
import { paginationSchema } from '#shared/schemas/common'
import { getDb } from '../../db'
import { notifications } from '../../db/schema'
import { countRows, getPaginationOffset } from '../../repositories/base'
import { defineSafeEventHandler } from '../../utils/error-handler'
import { sendSuccess } from '../../utils/response'
import { requireAuth } from '../../utils/session'
import { getValidatedQueryWithZod } from '../../utils/validation'

const notificationsQuerySchema = paginationSchema.extend({
  unread: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => v === 'true'),
})

const DUMMY_NOTIFICATIONS = [
  {
    id: 'demo-notif-1',
    title: 'Production deployment succeeded',
    message: 'Viper v2.4.0 is now live across all edge regions with zero downtime.',
    type: 'success',
    user: {
      id: 1,
      name: 'john doe',
      avatar: '/avatars/owl.png',
    },
    link: '/dashboard',
    readAt: null,
    createdAt: new Date(Date.now() - 8 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-notif-2',
    title: 'New sign-in from Chrome on Windows',
    message: 'Your account was accessed from New Delhi, IN. Review active sessions if unexpected.',
    type: 'security',
    link: '/settings/security',
    readAt: null,
    createdAt: new Date(Date.now() - 35 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-notif-3',
    title: 'API rate quota at 84%',
    message: 'Workspace traffic is approaching the daily 1M request threshold.',
    type: 'warning',
    user: {
      id: 1,
      name: 'John doe',
      avatar: null,
    },
    link: '/dashboard/analytics',
    readAt: null,
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-notif-4',
    title: 'Team member joined workspace',
    message: 'Priya Nair accepted your invitation and joined the Product Design role.',
    type: 'info',
    link: '/users',
    readAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-notif-5',
    title: 'Nightly database backup completed',
    message: 'PostgreSQL snapshot (1.84 GB) verified and encrypted in primary storage.',
    type: 'info',
    link: '/audit-logs',
    readAt: new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString(),
  },
]

export default defineSafeEventHandler(async (event) => {
  const session = await requireAuth(event)
  const query = getValidatedQueryWithZod(event, notificationsQuerySchema)
  const { limit, offset, toMeta } = getPaginationOffset(query.page, query.limit)
  const db = getDb()

  const conditions: SQL[] = [eq(notifications.userId, session.userId)]
  if (query.unread) {
    conditions.push(isNull(notifications.readAt))
  }

  const whereClause = and(...conditions)

  const [totalForUser] = await db
    .select({ count: countRows })
    .from(notifications)
    .where(eq(notifications.userId, session.userId))

  if ((totalForUser?.count ?? 0) === 0) {
    const filtered = query.unread
      ? DUMMY_NOTIFICATIONS.filter((item) => item.readAt === null)
      : DUMMY_NOTIFICATIONS
    const paged = filtered.slice(offset, offset + limit)
    const unreadCount = DUMMY_NOTIFICATIONS.filter((item) => item.readAt === null).length

    return sendSuccess(
      event,
      {
        items: paged,
        unreadCount,
      },
      { meta: toMeta(filtered.length) },
    )
  }

  const [countResult] = await db.select({ count: countRows }).from(notifications).where(whereClause)

  const [unreadResult] = await db
    .select({ count: countRows })
    .from(notifications)
    .where(and(eq(notifications.userId, session.userId), isNull(notifications.readAt)))

  const items = await db
    .select()
    .from(notifications)
    .where(whereClause)
    .orderBy(desc(notifications.createdAt))
    .limit(limit)
    .offset(offset)

  return sendSuccess(
    event,
    {
      items,
      unreadCount: unreadResult?.count ?? 0,
    },
    { meta: toMeta(countResult?.count ?? 0) },
  )
})
