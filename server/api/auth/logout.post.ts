import { defineSafeEventHandler } from '../../utils/error-handler'
import { sendSuccess } from '../../utils/response'
import { revokeCurrentSession } from '../../utils/session'

export default defineSafeEventHandler(async (event) => {
  await revokeCurrentSession(event)
  return sendSuccess(event, null, { message: 'Signed out successfully' })
})
