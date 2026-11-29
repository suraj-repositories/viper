import { eq } from 'drizzle-orm'
import { twoFactorEnableSchema } from '#shared/schemas/auth'
import { getDb, withTransaction } from '../../../db'
import { recoveryCodes, twoFactorAuth } from '../../../db/schema'
import { AppError, defineSafeEventHandler } from '../../../utils/error-handler'
import { sendSuccess } from '../../../utils/response'
import { requireAuth } from '../../../utils/session'
import {
  decryptTotpSecret,
  generateRecoveryCodes,
  hashRecoveryCode,
  verifyTotpCode,
} from '../../../utils/totp'
import { readValidatedBodyWithZod } from '../../../utils/validation'

export default defineSafeEventHandler(async (event) => {
  const session = await requireAuth(event)
  const body = await readValidatedBodyWithZod(event, twoFactorEnableSchema)
  const db = getDb()

  const [record] = await db
    .select()
    .from(twoFactorAuth)
    .where(eq(twoFactorAuth.userId, session.userId))

  if (!record) {
    throw new AppError({
      statusCode: 400,
      code: 'TWO_FACTOR_NOT_INITIALIZED',
      message: 'Please initiate 2FA setup first.',
    })
  }

  const plainSecret = decryptTotpSecret(record.secretEncrypted)
  if (!verifyTotpCode(plainSecret, body.code)) {
    throw new AppError({
      statusCode: 400,
      code: 'INVALID_TWO_FACTOR_CODE',
      message: 'Invalid authenticator code. Please try again.',
    })
  }

  const plainRecoveryCodes = generateRecoveryCodes(8)

  await withTransaction(async (tx) => {
    await tx
      .update(twoFactorAuth)
      .set({ enabled: true, verifiedAt: new Date() })
      .where(eq(twoFactorAuth.userId, session.userId))

    await tx.delete(recoveryCodes).where(eq(recoveryCodes.userId, session.userId))

    await tx.insert(recoveryCodes).values(
      plainRecoveryCodes.map((code) => ({
        userId: session.userId,
        codeHash: hashRecoveryCode(code),
      })),
    )
  })

  return sendSuccess(
    event,
    { recoveryCodes: plainRecoveryCodes },
    { message: 'Two-factor authentication enabled. Save your recovery codes securely.' },
  )
})
