import { getHeader, getRequestIP, setCookie } from 'h3'
import { and, eq, isNull, or } from 'drizzle-orm'
import { loginSchema } from '#shared/schemas/auth'
import { getDb } from '../../db'
import { loginHistory, twoFactorAuth, users } from '../../db/schema'
import { getUserPreferences } from '../../repositories/preferences'
import { AppError, defineSafeEventHandler } from '../../utils/error-handler'
import { verifyPassword } from '../../utils/password'
import { clearRateLimit, enforceRateLimit } from '../../utils/rate-limit'
import { sendSuccess } from '../../utils/response'
import { GENERIC_AUTH_MESSAGES, simulatePasswordCheck } from '../../utils/security'
import { createUserSession } from '../../utils/session'
import { signTwoFactorChallenge } from '../../utils/totp'
import { readValidatedBodyWithZod } from '../../utils/validation'

export default defineSafeEventHandler(async (event) => {
  const body = await readValidatedBodyWithZod(event, loginSchema)
  const identifier = body.identifier.toLowerCase()

  enforceRateLimit(event, {
    keyPrefix: 'auth:login',
    identifier,
    maxAttempts: 10,
    windowMs: 15 * 60 * 1000,
  })

  const db = getDb()
  const ipAddress = getRequestIP(event, { xForwardedFor: true }) || null
  const userAgent = getHeader(event, 'user-agent') || null

  const [user] = await db
    .select()
    .from(users)
    .where(
      and(or(eq(users.email, identifier), eq(users.username, identifier)), isNull(users.deletedAt)),
    )

  if (!user || !user.passwordHash) {
    await simulatePasswordCheck(body.password)
    await db.insert(loginHistory).values({
      userId: user?.id ?? null,
      emailAttempted: identifier,
      status: 'failed_password',
      ipAddress,
      userAgent,
    })
    throw new AppError({
      statusCode: 401,
      code: 'INVALID_CREDENTIALS',
      message: GENERIC_AUTH_MESSAGES.INVALID_CREDENTIALS,
    })
  }

  const valid = await verifyPassword(user.passwordHash, body.password)
  if (!valid) {
    await db.insert(loginHistory).values({
      userId: user.id,
      emailAttempted: identifier,
      status: 'failed_password',
      ipAddress,
      userAgent,
    })
    throw new AppError({
      statusCode: 401,
      code: 'INVALID_CREDENTIALS',
      message: GENERIC_AUTH_MESSAGES.INVALID_CREDENTIALS,
    })
  }

  if (user.status === 'suspended') {
    await db.insert(loginHistory).values({
      userId: user.id,
      emailAttempted: identifier,
      status: 'locked',
      ipAddress,
      userAgent,
    })
    throw new AppError({
      statusCode: 403,
      code: 'ACCOUNT_SUSPENDED',
      message: 'Your account has been suspended. Please contact an administrator.',
    })
  }

  const [totp] = await db
    .select({ enabled: twoFactorAuth.enabled })
    .from(twoFactorAuth)
    .where(eq(twoFactorAuth.userId, user.id))

  if (totp?.enabled) {
    setCookie(event, 'viper_2fa_pending', signTwoFactorChallenge(user.id), {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 300,
    })

    return sendSuccess(event, {
      requiresTwoFactor: true,
    })
  }

  await createUserSession(event, user.id, { rememberMe: body.rememberMe })
  await db.insert(loginHistory).values({
    userId: user.id,
    emailAttempted: identifier,
    status: 'success',
    ipAddress,
    userAgent,
  })

  clearRateLimit(event, 'auth:login', identifier)
  const preferences = await getUserPreferences(user.id)

  return sendSuccess(
    event,
    {
      requiresTwoFactor: false,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        status: user.status,
      },
      preferences,
    },
    { message: 'Signed in successfully' },
  )
})
