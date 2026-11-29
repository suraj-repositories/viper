import { eq } from 'drizzle-orm'
import type { DbExecutor } from '../db'
import { userPreferences, type UserPreference } from '../db/schema'
import { resolveExecutor } from './base'
import type { PreferencesInput } from '#shared/schemas/preferences'

export async function getUserPreferences(
  userId: string,
  executor?: DbExecutor,
): Promise<UserPreference | null> {
  const db = resolveExecutor(executor)
  const [prefs] = await db.select().from(userPreferences).where(eq(userPreferences.userId, userId))
  return prefs ?? null
}

export async function upsertUserPreferences(
  userId: string,
  input: PreferencesInput,
  executor?: DbExecutor,
): Promise<UserPreference> {
  const db = resolveExecutor(executor)
  const existing = await getUserPreferences(userId, db)

  if (!existing) {
    const [created] = await db
      .insert(userPreferences)
      .values({
        userId,
        ...input,
      })
      .returning()
    return created!
  }

  const [updated] = await db
    .update(userPreferences)
    .set(input)
    .where(eq(userPreferences.userId, userId))
    .returning()

  return updated!
}
