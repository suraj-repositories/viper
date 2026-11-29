import { getQuery } from 'h3'
import { AppError, defineSafeEventHandler } from '../../../../utils/error-handler'
import { handleOAuthLogin, verifyOAuthStateCookie } from '../../../../utils/oauth'

export default defineSafeEventHandler(async (event) => {
  const query = getQuery(event)
  const code = typeof query.code === 'string' ? query.code : ''
  const state = typeof query.state === 'string' ? query.state : undefined

  verifyOAuthStateCookie(event, state)

  if (!code) {
    throw new AppError({
      statusCode: 400,
      code: 'OAUTH_CODE_MISSING',
      message: 'Authorization code is missing.',
    })
  }

  const config = useRuntimeConfig()
  const redirectUri = `${config.public.appUrl}/api/auth/oauth/google/callback`

  const tokenRes = await $fetch<{
    access_token: string
    refresh_token?: string
    expires_in?: number
  }>('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: {
      code,
      client_id: config.oauth.googleClientId,
      client_secret: config.oauth.googleClientSecret,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    },
  })

  const userInfo = await $fetch<{
    sub: string
    email: string
    name?: string
    picture?: string
  }>('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: { Authorization: `Bearer ${tokenRes.access_token}` },
  })

  return handleOAuthLogin(event, {
    provider: 'google',
    providerAccountId: userInfo.sub,
    email: userInfo.email,
    fullName: userInfo.name || userInfo.email.split('@')[0] || 'User',
    avatarUrl: userInfo.picture ?? null,
    accessToken: tokenRes.access_token,
    refreshToken: tokenRes.refresh_token ?? null,
    expiresAt: tokenRes.expires_in ? new Date(Date.now() + tokenRes.expires_in * 1000) : null,
  })
})
