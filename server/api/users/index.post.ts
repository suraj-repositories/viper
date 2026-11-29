import { getRequestIP } from 'h3'
import { eq, or } from 'drizzle-orm'
import { createUserSchema } from '#shared/schemas/users'
import { getDb, withTransaction } from '../../db'
import { auditLogs, roles, userPreferences, userProfiles, userRoles, users } from '../../db/schema'
import { AppError, defineSafeEventHandler } from '../../utils/error-handler'
import { hashPassword } from '../../utils/password'
import { requirePermission } from '../../utils/rbac'
import { sendSuccess } from '../../utils/response'
import { readValidatedBodyWithZod } from '../../utils/validation'

export default defineSafeEventHandler(async (event) => {
  const { session } = await requirePermission(event, 'users:create')
  const body = await readValidatedBodyWithZod(event, createUserSchema)
  const db = getDb()

  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(or(eq(users.email, body.email), eq(users.username, body.username)))

  if (existing.length > 0) {
    throw new AppError({
      statusCode: 409,
      code: 'USER_EXISTS',
      message: 'A user with this email or username already exists.',
    })
  }

  const passwordHash = await hashPassword(body.password)
  const ipAddress = getRequestIP(event, { xForwardedFor: true }) || null

  const created = await withTransaction(async (tx) => {
    const [user] = await tx
      .insert(users)
      .values({
        email: body.email,
        username: body.username,
        passwordHash,
        status: body.status,
        emailVerifiedAt: body.status === 'active' ? new Date() : null,
      })
      .returning({
        id: users.id,
        email: users.email,
        username: users.username,
        status: users.status,
        createdAt: users.createdAt,
      })

    if (!user) {
      throw new AppError({
        statusCode: 500,
        code: 'CREATE_FAILED',
        message: 'Failed to create user.',
      })
    }

    await tx.insert(userProfiles).values({
      userId: user.id,
      fullName: body.fullName,
      phone: body.phone ?? null,
      bio: body.bio ?? null,
    })

    await tx.insert(userPreferences).values({ userId: user.id })

    if (body.roleIds.length > 0) {
      await tx.insert(userRoles).values(
        body.roleIds.map((roleId) => ({
          userId: user.id,
          roleId,
        })),
      )
    } else {
      const [defaultRole] = await tx.select().from(roles).where(eq(roles.slug, 'user'))
      if (defaultRole) {
        await tx.insert(userRoles).values({ userId: user.id, roleId: defaultRole.id })
      }
    }

    await tx.insert(auditLogs).values({
      actorId: session.userId,
      action: 'user.created',
      resource: 'user',
      resourceId: user.id,
      metadata: { email: user.email, username: user.username },
      ipAddress,
    })

    return user
  })

  return sendSuccess(event, created, { statusCode: 201, message: 'User created.' })
})
