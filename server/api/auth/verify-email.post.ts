import { and, eq, gt, isNull } from 'drizzle-orm'
import { verifyEmailSchema } from '#shared/schemas/auth'
import { getDb, withTransaction } from '../../db'
import { emailVerificationTokens, users } from '../../db/schema'
import { AppError, defineSafeEventHandler } from '../../utils/error-handler'
import { enforceRateLimit } from '../../utils/rate-limit'
import { sendSuccess } from '../../utils/response'
import { hashToken } from '../../utils/tokens'
import { readValidatedBodyWithZod } from '../../utils/validation'

export default defineSafeEventHandler(async (event) => {
  enforceRateLimit(event, {
    keyPrefix: 'auth:verify-email',
    maxAttempts: 10,
    windowMs: 15 * 60 * 1000,
  })
  const body = await readValidatedBodyWithZod(event, verifyEmailSchema)
  const tokenHash = hashToken(body.token)
  const db = getDb()
  const now = new Date()

  const [record] = await db
    .select()
    .from(emailVerificationTokens)
    .where(
      and(
        eq(emailVerificationTokens.tokenHash, tokenHash),
        isNull(emailVerificationTokens.usedAt),
        gt(emailVerificationTokens.expiresAt, now),
      ),
    )

  if (!record) {
    throw new AppError({
      statusCode: 400,
      code: 'INVALID_OR_EXPIRED_TOKEN',
      message: 'This verification link is invalid or has expired.',
    })
  }

  await withTransaction(async (tx) => {
    await tx
      .update(emailVerificationTokens)
      .set({ usedAt: now })
      .where(eq(emailVerificationTokens.id, record.id))

    await tx
      .update(users)
      .set({
        emailVerifiedAt: now,
        status: 'active',
      })
      .where(eq(users.id, record.userId))
  })

  return sendSuccess(event, { verified: true }, { message: 'Email verified successfully.' })
})
