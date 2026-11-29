import { eq } from 'drizzle-orm'
import { twoFactorDisableSchema } from '#shared/schemas/auth'
import { getDb, withTransaction } from '../../../db'
import { recoveryCodes, twoFactorAuth, users } from '../../../db/schema'
import { AppError, defineSafeEventHandler } from '../../../utils/error-handler'
import { verifyPassword } from '../../../utils/password'
import { sendSuccess } from '../../../utils/response'
import { requireAuth } from '../../../utils/session'
import { readValidatedBodyWithZod } from '../../../utils/validation'

export default defineSafeEventHandler(async (event) => {
  const session = await requireAuth(event)
  const body = await readValidatedBodyWithZod(event, twoFactorDisableSchema)
  const db = getDb()

  const [user] = await db
    .select({ passwordHash: users.passwordHash })
    .from(users)
    .where(eq(users.id, session.userId))

  if (user?.passwordHash) {
    const valid = await verifyPassword(user.passwordHash, body.password)
    if (!valid) {
      throw new AppError({
        statusCode: 401,
        code: 'INVALID_PASSWORD',
        message: 'Incorrect password.',
      })
    }
  }

  await withTransaction(async (tx) => {
    await tx
      .update(twoFactorAuth)
      .set({ enabled: false, verifiedAt: null })
      .where(eq(twoFactorAuth.userId, session.userId))

    await tx.delete(recoveryCodes).where(eq(recoveryCodes.userId, session.userId))
  })

  return sendSuccess(event, { disabled: true }, { message: 'Two-factor authentication disabled.' })
})
