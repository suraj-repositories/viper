import { getRequestIP } from 'h3'
import { z } from 'zod'
import { withTransaction } from '../../db'
import { appSettings, auditLogs } from '../../db/schema'
import { defineSafeEventHandler } from '../../utils/error-handler'
import { requirePermission } from '../../utils/rbac'
import { sendSuccess } from '../../utils/response'
import { readValidatedBodyWithZod } from '../../utils/validation'

const updateSettingsSchema = z.record(z.string().min(1).max(100), z.unknown())

export default defineSafeEventHandler(async (event) => {
  const { session } = await requirePermission(event, 'settings:manage')
  const body = await readValidatedBodyWithZod(event, updateSettingsSchema)
  const ipAddress = getRequestIP(event, { xForwardedFor: true }) || null

  await withTransaction(async (tx) => {
    for (const [key, valueJson] of Object.entries(body)) {
      await tx
        .insert(appSettings)
        .values({
          key,
          valueJson,
          updatedBy: session.userId,
        })
        .onConflictDoUpdate({
          target: appSettings.key,
          set: {
            valueJson,
            updatedBy: session.userId,
            updatedAt: new Date(),
          },
        })
    }

    await tx.insert(auditLogs).values({
      actorId: session.userId,
      action: 'settings.updated',
      resource: 'app_settings',
      metadata: { keys: Object.keys(body) },
      ipAddress,
    })
  })

  return sendSuccess(event, body, { message: 'Application settings updated.' })
})
