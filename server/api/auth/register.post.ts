import { eq, or } from 'drizzle-orm'
import { registerSchema } from '#shared/schemas/auth'
import { getDb, withTransaction } from '../../db'
import {
  emailVerificationTokens,
  roles,
  userPreferences,
  userProfiles,
  userRoles,
  users,
} from '../../db/schema'
import { AppError, defineSafeEventHandler } from '../../utils/error-handler'
import { hashPassword } from '../../utils/password'
import { enforceRateLimit } from '../../utils/rate-limit'
import { sendSuccess } from '../../utils/response'
import { generateSecureToken, hashToken } from '../../utils/tokens'
import { readValidatedBodyWithZod } from '../../utils/validation'

export default defineSafeEventHandler(async (event) => {
  enforceRateLimit(event, {
    keyPrefix: 'auth:register',
    maxAttempts: 5,
    windowMs: 15 * 60 * 1000,
  })

  const body = await readValidatedBodyWithZod(event, registerSchema)
  const db = getDb()

  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(or(eq(users.email, body.email), eq(users.username, body.username)))

  if (existing.length > 0) {
    throw new AppError({
      statusCode: 409,
      code: 'ACCOUNT_EXISTS',
      message: 'An account with this email or username already exists.',
    })
  }

  const passwordHash = await hashPassword(body.password)
  const rawVerificationToken = generateSecureToken(32)
  const verificationTokenHash = hashToken(rawVerificationToken)
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000)

  const createdUser = await withTransaction(async (tx) => {
    const [user] = await tx
      .insert(users)
      .values({
        email: body.email,
        username: body.username,
        passwordHash,
        status: 'pending',
      })
      .returning({
        id: users.id,
        email: users.email,
        username: users.username,
        status: users.status,
      })

    if (!user) {
      throw new AppError({
        statusCode: 500,
        code: 'REGISTRATION_FAILED',
        message: 'Failed to create user account',
      })
    }

    await tx.insert(userProfiles).values({
      userId: user.id,
      fullName: body.fullName,
    })

    await tx.insert(userPreferences).values({
      userId: user.id,
    })

    const [defaultRole] = await tx.select().from(roles).where(eq(roles.slug, 'user'))
    if (defaultRole) {
      await tx.insert(userRoles).values({
        userId: user.id,
        roleId: defaultRole.id,
      })
    }

    await tx.insert(emailVerificationTokens).values({
      userId: user.id,
      tokenHash: verificationTokenHash,
      expiresAt,
    })

    return user
  })

  return sendSuccess(
    event,
    {
      user: createdUser,
      requiresEmailVerification: true,
    },
    {
      statusCode: 201,
      message: 'Registration successful. Please check your email to verify your account.',
    },
  )
})
