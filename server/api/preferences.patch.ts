import { preferencesSchema } from '#shared/schemas/preferences'
import { upsertUserPreferences } from '../repositories/preferences'
import { defineSafeEventHandler } from '../utils/error-handler'
import { sendSuccess } from '../utils/response'
import { requireAuth } from '../utils/session'
import { readValidatedBodyWithZod } from '../utils/validation'

export default defineSafeEventHandler(async (event) => {
  const session = await requireAuth(event)
  const body = await readValidatedBodyWithZod(event, preferencesSchema)
  const updated = await upsertUserPreferences(session.userId, body)
  return sendSuccess(event, updated, { message: 'Preferences updated' })
})
