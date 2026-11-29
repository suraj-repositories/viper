import { sendRedirect } from 'h3'
import { AppError, defineSafeEventHandler } from '../../../utils/error-handler'
import { issueOAuthStateCookie } from '../../../utils/oauth'

export default defineSafeEventHandler((event) => {
  const config = useRuntimeConfig()
  const clientId = config.oauth.googleClientId

  if (!clientId) {
    throw new AppError({
      statusCode: 501,
      code: 'OAUTH_NOT_CONFIGURED',
      message: 'Google OAuth is not configured.',
    })
  }

  const state = issueOAuthStateCookie(event)
  const redirectUri = `${config.public.appUrl}/api/auth/oauth/google/callback`
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    state,
    access_type: 'offline',
    prompt: 'consent',
  })

  return sendRedirect(event, `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`)
})
