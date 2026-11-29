import { defineSafeEventHandler } from '../../utils/error-handler'
import { sendSuccess } from '../../utils/response'
import { requireAuth, revokeAllUserSessions } from '../../utils/session'

export default defineSafeEventHandler(async (event) => {
  const session = await requireAuth(event)
  await revokeAllUserSessions(event, session.userId)
  return sendSuccess(event, null, { message: 'Signed out from all devices' })
})
