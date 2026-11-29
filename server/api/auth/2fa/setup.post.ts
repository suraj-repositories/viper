import { eq } from 'drizzle-orm'
import { getDb } from '../../../db'
import { twoFactorAuth } from '../../../db/schema'
import { AppError, defineSafeEventHandler } from '../../../utils/error-handler'
import { sendSuccess } from '../../../utils/response'
import { requireAuth } from '../../../utils/session'
import { encryptTotpSecret, generateTotpSetup } from '../../../utils/totp'

export default defineSafeEventHandler(async (event) => {
  const session = await requireAuth(event)
  const db = getDb()

  const [existing] = await db
    .select({ enabled: twoFactorAuth.enabled })
    .from(twoFactorAuth)
    .where(eq(twoFactorAuth.userId, session.userId))

  if (existing?.enabled) {
    throw new AppError({
      statusCode: 400,
      code: 'TWO_FACTOR_ALREADY_ENABLED',
      message: 'Two-factor authentication is already enabled.',
    })
  }

  const setup = await generateTotpSetup(session.email)
  const secretEncrypted = encryptTotpSecret(setup.secretBase32)

  if (existing) {
    await db
      .update(twoFactorAuth)
      .set({ secretEncrypted, enabled: false, verifiedAt: null })
      .where(eq(twoFactorAuth.userId, session.userId))
  } else {
    await db.insert(twoFactorAuth).values({
      userId: session.userId,
      secretEncrypted,
      enabled: false,
    })
  }

  return sendSuccess(event, {
    qrCodeDataUrl: setup.qrCodeDataUrl,
    secret: setup.secretBase32,
  })
})
