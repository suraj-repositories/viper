import { getUserPreferences } from '../repositories/preferences'
import { defineSafeEventHandler } from '../utils/error-handler'
import { sendSuccess } from '../utils/response'
import { requireAuth } from '../utils/session'

export default defineSafeEventHandler(async (event) => {
  const session = await requireAuth(event)
  const prefs = await getUserPreferences(session.userId)
  return sendSuccess(event, prefs)
})
