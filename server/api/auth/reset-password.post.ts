import { and, eq, gt, isNull } from 'drizzle-orm'
import { resetPasswordSchema } from '#shared/schemas/auth'
import { getDb, withTransaction } from '../../db'
import { passwordResetTokens, sessions, users } from '../../db/schema'
import { AppError, defineSafeEventHandler } from '../../utils/error-handler'
import { hashPassword } from '../../utils/password'
import { enforceRateLimit } from '../../utils/rate-limit'
import { sendSuccess } from '../../utils/response'
import { hashToken } from '../../utils/tokens'
import { readValidatedBodyWithZod } from '../../utils/validation'

export default defineSafeEventHandler(async (event) => {
  enforceRateLimit(event, {
    keyPrefix: 'auth:reset-password',
    maxAttempts: 10,
    windowMs: 15 * 60 * 1000,
  })
  const body = await readValidatedBodyWithZod(event, resetPasswordSchema)
  const tokenHash = hashToken(body.token)
  const db = getDb()
  const now = new Date()

  const [record] = await db
    .select()
    .from(passwordResetTokens)
    .where(
      and(
        eq(passwordResetTokens.tokenHash, tokenHash),
        isNull(passwordResetTokens.usedAt),
        gt(passwordResetTokens.expiresAt, now),
      ),
    )

  if (!record) {
    throw new AppError({
      statusCode: 400,
      code: 'INVALID_OR_EXPIRED_TOKEN',
      message: 'This password reset link is invalid or has expired.',
    })
  }

  const newHash = await hashPassword(body.password)

  await withTransaction(async (tx) => {
    await tx
      .update(passwordResetTokens)
      .set({ usedAt: now })
      .where(eq(passwordResetTokens.id, record.id))

    await tx.update(users).set({ passwordHash: newHash }).where(eq(users.id, record.userId))

    await tx.delete(sessions).where(eq(sessions.userId, record.userId))
  })

  return sendSuccess(event, null, {
    message: 'Password reset successfully. You can now sign in with your new password.',
  })
})
