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
