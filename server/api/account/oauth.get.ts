import { eq } from 'drizzle-orm'
import { getDb } from '../../../db'
import { oauthAccounts } from '../../../db/schema'
import { defineSafeEventHandler } from '../../../utils/error-handler'
import { sendSuccess } from '../../../utils/response'
import { requireAuth } from '../../../utils/session'

export default defineSafeEventHandler(async (event) => {
  const session = await requireAuth(event)
  const db = getDb()

  const accounts = await db
    .select({
      id: oauthAccounts.id,
      provider: oauthAccounts.provider,
      createdAt: oauthAccounts.createdAt,
    })
    .from(oauthAccounts)
    .where(eq(oauthAccounts.userId, session.userId))

  return sendSuccess(event, accounts)
})
