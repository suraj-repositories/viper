import { and, eq } from 'drizzle-orm'
import { getRouterParam } from 'h3'
import { getDb } from '../../../../db'
import { oauthAccounts } from '../../../../db/schema'
import { AppError, defineSafeEventHandler } from '../../../../utils/error-handler'
import { sendSuccess } from '../../../../utils/response'
import { requireAuth } from '../../../../utils/session'

export default defineSafeEventHandler(async (event) => {
  const session = await requireAuth(event)
  const provider = getRouterParam(event, 'provider')

  if (!provider || (provider !== 'google' && provider !== 'github')) {
    throw new AppError({ statusCode: 400, code: 'INVALID_PROVIDER', message: 'Invalid provider.' })
  }

  await getDb()
    .delete(oauthAccounts)
    .where(and(eq(oauthAccounts.userId, session.userId), eq(oauthAccounts.provider, provider)))

  return sendSuccess(event, { unlinked: true }, { message: `${provider} account unlinked.` })
})
