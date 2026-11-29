import { eq } from 'drizzle-orm'
import { createRoleSchema } from '#shared/schemas/rbac'
import { getDb, withTransaction } from '../../db'
import { rolePermissions, roles } from '../../db/schema'
import { AuditService } from '../../services/audit'
import { AppError, defineSafeEventHandler } from '../../utils/error-handler'
import { requirePermission } from '../../utils/rbac'
import { sendSuccess } from '../../utils/response'
import { readValidatedBodyWithZod } from '../../utils/validation'

export default defineSafeEventHandler(async (event) => {
  const { session } = await requirePermission(event, 'roles:manage')
  const body = await readValidatedBodyWithZod(event, createRoleSchema)
  const slug =
    body.slug ||
    body.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')

  const db = getDb()
  const [existing] = await db.select({ id: roles.id }).from(roles).where(eq(roles.slug, slug))
  if (existing) {
    throw new AppError({
      statusCode: 409,
      code: 'ROLE_EXISTS',
      message: 'A role with this slug already exists.',
    })
  }

  const created = await withTransaction(async (tx) => {
    const [role] = await tx
      .insert(roles)
      .values({
        name: body.name,
        slug,
        description: body.description ?? null,
        isSystem: false,
      })
      .returning()

    if (role && body.permissionIds.length > 0) {
      await tx.insert(rolePermissions).values(
        body.permissionIds.map((permissionId) => ({
          roleId: role.id,
          permissionId,
        })),
      )
    }

    return role
  })

  if (created) {
    await AuditService.logFromEvent(event, {
      actorId: session.userId,
      action: 'role.created',
      resource: 'role',
      resourceId: created.id,
      metadata: { name: created.name, slug: created.slug },
    })
  }

  return sendSuccess(event, created, { statusCode: 201, message: 'Role created.' })
})
