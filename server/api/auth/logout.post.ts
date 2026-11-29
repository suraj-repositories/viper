import { AuditService } from '../../services/audit'
import { defineSafeEventHandler } from '../../utils/error-handler'
import { sendSuccess } from '../../utils/response'
import { getSessionContext, revokeCurrentSession } from '../../utils/session'

export default defineSafeEventHandler(async (event) => {
  const session = await getSessionContext(event)
  await revokeCurrentSession(event)

  if (session) {
    await AuditService.logFromEvent(event, {
      actorId: session.userId,
      action: 'auth.logout',
      resource: 'session',
      resourceId: session.sessionId,
    })
  }

  return sendSuccess(event, null, { message: 'Signed out successfully' })
})
