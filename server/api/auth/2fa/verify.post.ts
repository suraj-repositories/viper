import { deleteCookie, getCookie, getHeader, getRequestIP } from 'h3'
import { and, eq, isNull } from 'drizzle-orm'
import { twoFactorVerifySchema } from '#shared/schemas/auth'
import { getDb } from '../../../db'
import { loginHistory, recoveryCodes, twoFactorAuth, users } from '../../../db/schema'
import { getUserPreferences } from '../../../repositories/preferences'
import { AppError, defineSafeEventHandler } from '../../../utils/error-handler'
import { enforceRateLimit } from '../../../utils/rate-limit'
import { sendSuccess } from '../../../utils/response'
import { createUserSession } from '../../../utils/session'
import {
  decryptTotpSecret,
  hashRecoveryCode,
  verifyTotpCode,
  verifyTwoFactorChallenge,
} from '../../../utils/totp'
import { readValidatedBodyWithZod } from '../../../utils/validation'

export default defineSafeEventHandler(async (event) => {
  enforceRateLimit(event, {
    keyPrefix: 'auth:2fa-verify',
    maxAttempts: 10,
    windowMs: 15 * 60 * 1000,
  })

  const challengeCookie = getCookie(event, 'viper_2fa_pending')
  const userId = challengeCookie ? verifyTwoFactorChallenge(challengeCookie) : null

  if (!userId) {
    throw new AppError({
      statusCode: 401,
      code: 'TWO_FACTOR_SESSION_EXPIRED',
      message: 'Your 2FA verification session has expired. Please sign in again.',
    })
  }

  const body = await readValidatedBodyWithZod(event, twoFactorVerifySchema)
  const db = getDb()

  const [totp] = await db
    .select()
    .from(twoFactorAuth)
    .where(and(eq(twoFactorAuth.userId, userId), eq(twoFactorAuth.enabled, true)))

  if (!totp) {
    throw new AppError({
      statusCode: 400,
      code: 'TWO_FACTOR_NOT_ENABLED',
      message: 'Two-factor authentication is not enabled for this account.',
    })
  }

  let verified = verifyTotpCode(decryptTotpSecret(totp.secretEncrypted), body.code)

  if (!verified) {
    const codeHash = hashRecoveryCode(body.code)
    const [recovery] = await db
      .select()
      .from(recoveryCodes)
      .where(
        and(
          eq(recoveryCodes.userId, userId),
          eq(recoveryCodes.codeHash, codeHash),
          isNull(recoveryCodes.usedAt),
        ),
      )

    if (recovery) {
      await db
        .update(recoveryCodes)
        .set({ usedAt: new Date() })
        .where(eq(recoveryCodes.id, recovery.id))
      verified = true
    }
  }

  const [user] = await db
    .select({ id: users.id, email: users.email, username: users.username, status: users.status })
    .from(users)
    .where(eq(users.id, userId))

  const ipAddress = getRequestIP(event, { xForwardedFor: true }) || null
  const userAgent = getHeader(event, 'user-agent') || null

  if (!verified || !user) {
    await db.insert(loginHistory).values({
      userId,
      emailAttempted: user?.email ?? 'unknown',
      status: 'failed_2fa',
      ipAddress,
      userAgent,
    })
    throw new AppError({
      statusCode: 401,
      code: 'INVALID_TWO_FACTOR_CODE',
      message: 'Invalid verification or recovery code.',
    })
  }

  deleteCookie(event, 'viper_2fa_pending', { path: '/' })
  await createUserSession(event, user.id, { rememberMe: body.rememberMe })
  await db.insert(loginHistory).values({
    userId: user.id,
    emailAttempted: user.email,
    status: 'success',
    ipAddress,
    userAgent,
  })

  const preferences = await getUserPreferences(user.id)

  return sendSuccess(
    event,
    { user, preferences },
    { message: 'Two-factor verification successful.' },
  )
})
