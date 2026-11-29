import { eq } from 'drizzle-orm'
import { getDb } from '../../../db'
import { userProfiles, users } from '../../../db/schema'
import { AppError, defineSafeEventHandler } from '../../../utils/error-handler'
import { sendSuccess } from '../../../utils/response'
import { requireAuth } from '../../../utils/session'

export default defineSafeEventHandler(async (event) => {
  const session = await requireAuth(event)
  const db = getDb()

  const [user] = await db
    .select({
      id: users.id,
      email: users.email,
      username: users.username,
      status: users.status,
      emailVerifiedAt: users.emailVerifiedAt,
    })
    .from(users)
    .where(eq(users.id, session.userId))

  if (!user) {
    throw new AppError({ statusCode: 404, code: 'USER_NOT_FOUND', message: 'User not found.' })
  }

  const [profile] = await db
    .select()
    .from(userProfiles)
    .where(eq(userProfiles.userId, session.userId))

  return sendSuccess(event, { user, profile: profile ?? null })
})
