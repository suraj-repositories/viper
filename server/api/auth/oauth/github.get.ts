import { sendRedirect } from 'h3'
import { AppError, defineSafeEventHandler } from '../../../utils/error-handler'
import { issueOAuthStateCookie } from '../../../utils/oauth'

export default defineSafeEventHandler((event) => {
  const config = useRuntimeConfig()
  const clientId = config.oauth.githubClientId

  if (!clientId) {
    throw new AppError({
      statusCode: 501,
      code: 'OAUTH_NOT_CONFIGURED',
      message: 'GitHub OAuth is not configured.',
    })
  }

  const state = issueOAuthStateCookie(event)
  const redirectUri = `${config.public.appUrl}/api/auth/oauth/github/callback`
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    scope: 'read:user user:email',
    state,
  })

  return sendRedirect(event, `https://github.com/login/oauth/authorize?${params.toString()}`)
})
