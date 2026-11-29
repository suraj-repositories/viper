import { getDb } from '../../db'
import { appSettings } from '../../db/schema'
import { defineSafeEventHandler } from '../../utils/error-handler'
import { requirePermission } from '../../utils/rbac'
import { sendSuccess } from '../../utils/response'

export default defineSafeEventHandler(async (event) => {
  await requirePermission(event, 'settings:manage')
  const rows = await getDb().select().from(appSettings)

  const settingsMap: Record<string, unknown> = {}
  for (const row of rows) {
    settingsMap[row.key] = row.valueJson
  }

  return sendSuccess(event, settingsMap)
})
