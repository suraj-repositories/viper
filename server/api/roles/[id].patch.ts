import { eq } from 'drizzle-orm'
import { uuidParamSchema } from '#shared/schemas/common'
import { updateRoleSchema } from '#shared/schemas/rbac'
import { getDb, withTransaction } from '../../db'
import { rolePermissions, roles } from '../../db/schema'
import { AppError, defineSafeEventHandler } from '../../utils/error-handler'
import { requirePermission } from '../../utils/rbac'
import { sendSuccess } from '../../utils/response'
import { getValidatedParamsWithZod, readValidatedBodyWithZod } from '../../utils/validation'

export default defineSafeEventHandler(async (event) => {
  await requirePermission(event, 'roles:manage')
  const { id } = getValidatedParamsWithZod(event, uuidParamSchema)
  const body = await readValidatedBodyWithZod(event, updateRoleSchema)
  const db = getDb()

  const [existing] = await db.select().from(roles).where(eq(roles.id, id))
  if (!existing) {
    throw new AppError({ statusCode: 404, code: 'ROLE_NOT_FOUND', message: 'Role not found.' })
  }

  const updated = await withTransaction(async (tx) => {
    const [role] = await tx
      .update(roles)
      .set({
        ...(body.name !== undefined ? { name: body.name } : {}),
        ...(body.description !== undefined ? { description: body.description } : {}),
      })
      .where(eq(roles.id, id))
      .returning()

    if (body.permissionIds !== undefined) {
      await tx.delete(rolePermissions).where(eq(rolePermissions.roleId, id))
      if (body.permissionIds.length > 0) {
        await tx.insert(rolePermissions).values(
          body.permissionIds.map((permissionId) => ({
            roleId: id,
            permissionId,
          })),
        )
      }
    }

    return role
  })

  return sendSuccess(event, updated, { message: 'Role updated.' })
})
