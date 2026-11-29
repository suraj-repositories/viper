import { desc, eq } from 'drizzle-orm'
import { paginationSchema } from '#shared/schemas/common'
import { getDb } from '../../db'
import { loginHistory } from '../../db/schema'
import { countRows, getPaginationOffset } from '../../repositories/base'
import { defineSafeEventHandler } from '../../utils/error-handler'
import { sendSuccess } from '../../utils/response'
import { requireAuth } from '../../utils/session'
import { getValidatedQueryWithZod } from '../../utils/validation'

export default defineSafeEventHandler(async (event) => {
  const session = await requireAuth(event)
  const query = getValidatedQueryWithZod(event, paginationSchema)
  const { page, limit, offset, toMeta } = getPaginationOffset(query.page, query.limit)
  const db = getDb()

  const [countResult] = await db
    .select({ count: countRows })
    .from(loginHistory)
    .where(eq(loginHistory.userId, session.userId))

  const items = await db
    .select({
      id: loginHistory.id,
      emailAttempted: loginHistory.emailAttempted,
      status: loginHistory.status,
      ipAddress: loginHistory.ipAddress,
      userAgent: loginHistory.userAgent,
      location: loginHistory.location,
      createdAt: loginHistory.createdAt,
    })
    .from(loginHistory)
    .where(eq(loginHistory.userId, session.userId))
    .orderBy(desc(loginHistory.createdAt))
    .limit(limit)
    .offset(offset)

  return sendSuccess(event, items, {
    meta: toMeta(countResult?.count ?? 0),
  })
})
