import { eq } from 'drizzle-orm'
import { createPermissionSchema } from '#shared/schemas/rbac'
import { getDb } from '../../db'
import { permissions } from '../../db/schema'
import { AppError, defineSafeEventHandler } from '../../utils/error-handler'
import { requirePermission } from '../../utils/rbac'
import { sendSuccess } from '../../utils/response'
import { readValidatedBodyWithZod } from '../../utils/validation'

export default defineSafeEventHandler(async (event) => {
  await requirePermission(event, 'roles:manage')
  const body = await readValidatedBodyWithZod(event, createPermissionSchema)
  const db = getDb()

  const [existing] = await db
    .select({ id: permissions.id })
    .from(permissions)
    .where(eq(permissions.slug, body.slug))

  if (existing) {
    throw new AppError({
      statusCode: 409,
      code: 'PERMISSION_EXISTS',
      message: 'A permission with this slug already exists.',
    })
  }

  const [created] = await db.insert(permissions).values(body).returning()
  return sendSuccess(event, created, { statusCode: 201, message: 'Permission created.' })
})
