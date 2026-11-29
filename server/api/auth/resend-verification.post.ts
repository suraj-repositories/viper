import { and, eq, isNull } from 'drizzle-orm'
import { resendVerificationSchema } from '#shared/schemas/auth'
import { getDb } from '../../db'
import { emailVerificationTokens, users } from '../../db/schema'
import { defineSafeEventHandler } from '../../utils/error-handler'
import { enforceRateLimit } from '../../utils/rate-limit'
import { sendSuccess } from '../../utils/response'
import { GENERIC_AUTH_MESSAGES } from '../../utils/security'
import { generateSecureToken, hashToken } from '../../utils/tokens'
import { readValidatedBodyWithZod } from '../../utils/validation'

export default defineSafeEventHandler(async (event) => {
  const body = await readValidatedBodyWithZod(event, resendVerificationSchema)

  enforceRateLimit(event, {
    keyPrefix: 'auth:resend-verification',
    identifier: body.email,
    maxAttempts: 3,
    windowMs: 15 * 60 * 1000,
  })

  const db = getDb()
  const [user] = await db
    .select({ id: users.id, emailVerifiedAt: users.emailVerifiedAt })
    .from(users)
    .where(and(eq(users.email, body.email), isNull(users.deletedAt)))

  if (user && !user.emailVerifiedAt) {
    const rawToken = generateSecureToken(32)
    await db.insert(emailVerificationTokens).values({
      userId: user.id,
      tokenHash: hashToken(rawToken),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    })
  }

  return sendSuccess(event, null, {
    message: GENERIC_AUTH_MESSAGES.VERIFICATION_SENT,
  })
})
