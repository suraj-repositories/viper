import { getAuthUserHydration } from '../../repositories/users'
import { AppError, defineSafeEventHandler } from '../../utils/error-handler'
import { sendSuccess } from '../../utils/response'
import { requireAuth } from '../../utils/session'

export default defineSafeEventHandler(async (event) => {
  const session = await requireAuth(event)
  const hydration = await getAuthUserHydration(session.userId)

  if (!hydration) {
    throw new AppError({
      statusCode: 404,
      code: 'USER_NOT_FOUND',
      message: 'User account not found',
    })
  }

  return sendSuccess(event, hydration)
})
