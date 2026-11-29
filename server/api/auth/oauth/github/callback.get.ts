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
  const tokenRes = await $fetch<{ access_token?: string }>(
    'https://github.com/login/oauth/access_token',
    {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: {
        client_id: config.oauth.githubClientId,
        client_secret: config.oauth.githubClientSecret,
        code,
      },
    },
  )

  if (!tokenRes.access_token) {
    throw new AppError({
      statusCode: 401,
      code: 'OAUTH_TOKEN_FAILED',
      message: 'Failed to obtain GitHub access token.',
    })
  }

  const headers = {
    Authorization: `Bearer ${tokenRes.access_token}`,
    Accept: 'application/vnd.github+json',
  }

  const user = await $fetch<{
    id: number
    login: string
    name?: string
    email?: string | null
    avatar_url?: string
  }>('https://api.github.com/user', { headers })

  let email = user.email
  if (!email) {
    const emails = await $fetch<Array<{ email: string; primary: boolean; verified: boolean }>>(
      'https://api.github.com/user/emails',
      { headers },
    )
    const primary = emails.find((e) => e.primary && e.verified) ?? emails.find((e) => e.verified)
    email = primary?.email ?? null
  }

  if (!email) {
    throw new AppError({
      statusCode: 400,
      code: 'OAUTH_EMAIL_REQUIRED',
      message: 'A verified email address is required from GitHub.',
    })
  }

  return handleOAuthLogin(event, {
    provider: 'github',
    providerAccountId: String(user.id),
    email,
    fullName: user.name || user.login,
    avatarUrl: user.avatar_url ?? null,
    accessToken: tokenRes.access_token,
  })
})
