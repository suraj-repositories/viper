import { eq } from 'drizzle-orm'
import { changePasswordSchema } from '#shared/schemas/auth'
import { getDb } from '../../db'
import { users } from '../../db/schema'
import { AppError, defineSafeEventHandler } from '../../utils/error-handler'
import { hashPassword, verifyPassword } from '../../utils/password'
import { sendSuccess } from '../../utils/response'
import { AuditService } from '../../services/audit'
import { requireAuth } from '../../utils/session'
import { readValidatedBodyWithZod } from '../../utils/validation'

export default defineSafeEventHandler(async (event) => {
  const session = await requireAuth(event)
  const body = await readValidatedBodyWithZod(event, changePasswordSchema)
  const db = getDb()

  const [user] = await db
    .select({ id: users.id, passwordHash: users.passwordHash })
    .from(users)
    .where(eq(users.id, session.userId))

  if (!user || !user.passwordHash) {
    throw new AppError({
      statusCode: 400,
      code: 'PASSWORD_NOT_SET',
      message: 'Password cannot be changed for an OAuth-only account.',
    })
  }

  const valid = await verifyPassword(user.passwordHash, body.currentPassword)
  if (!valid) {
    throw new AppError({
      statusCode: 400,
      code: 'INVALID_CURRENT_PASSWORD',
      message: 'Current password is incorrect.',
    })
  }

  const newHash = await hashPassword(body.newPassword)
  await db.update(users).set({ passwordHash: newHash }).where(eq(users.id, user.id))

  await AuditService.logFromEvent(event, {
    actorId: user.id,
    action: 'auth.password_changed',
    resource: 'user',
    resourceId: user.id,
  })

  return sendSuccess(event, null, { message: 'Password updated successfully.' })
})
