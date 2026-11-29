import { eq } from 'drizzle-orm'
import { deleteAccountSchema } from '#shared/schemas/auth'
import { getDb } from '../../db'
import { users } from '../../db/schema'
import { AppError, defineSafeEventHandler } from '../../utils/error-handler'
import { verifyPassword } from '../../utils/password'
import { sendSuccess } from '../../utils/response'
import { requireAuth, revokeAllUserSessions } from '../../utils/session'
import { readValidatedBodyWithZod } from '../../utils/validation'

export default defineSafeEventHandler(async (event) => {
  const session = await requireAuth(event)
  const body = await readValidatedBodyWithZod(event, deleteAccountSchema)
  const db = getDb()

  const [user] = await db
    .select({ id: users.id, passwordHash: users.passwordHash })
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

  if (body.hardDelete) {
    await db.delete(users).where(eq(users.id, session.userId))
  } else {
    await db
      .update(users)
      .set({ deletedAt: new Date(), status: 'suspended' })
      .where(eq(users.id, session.userId))
  }

  await revokeAllUserSessions(event, session.userId)

  return sendSuccess(
    event,
    { deleted: true, hardDelete: body.hardDelete },
    { message: 'Account deleted.' },
  )
})
