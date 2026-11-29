import { jsonb, pgTable, uuid, varchar } from 'drizzle-orm/pg-core'
import { timestamps, utcTimestamp } from './helpers'
import { users } from './users'

export interface NotificationPreferences {
  emailSecurityAlerts: boolean
  emailProductUpdates: boolean
  inAppAll: boolean
}

export const userPreferences = pgTable('user_preferences', {
  userId: uuid('user_id')
    .primaryKey()
    .references(() => users.id, { onDelete: 'cascade' }),
  theme: varchar('theme', { length: 32 }).default('Monochrome').notNull(),
  colorMode: varchar('color_mode', { length: 16 }).default('system').notNull(),
  accentColor: varchar('accent_color', { length: 16 }),
  font: varchar('font', { length: 32 }).default('Inter').notNull(),
  radius: varchar('radius', { length: 16 }).default('md').notNull(),
  density: varchar('density', { length: 16 }).default('comfortable').notNull(),
  sidebarStyle: varchar('sidebar_style', { length: 16 }).default('default').notNull(),
  notificationsJson: jsonb('notifications_json')
    .$type<NotificationPreferences>()
    .default({
      emailSecurityAlerts: true,
      emailProductUpdates: false,
      inAppAll: true,
    })
    .notNull(),
  ...timestamps,
})

export const appSettings = pgTable('app_settings', {
  key: varchar('key', { length: 100 }).primaryKey(),
  valueJson: jsonb('value_json').$type<unknown>().notNull(),
  updatedBy: uuid('updated_by').references(() => users.id, { onDelete: 'set null' }),
  updatedAt: utcTimestamp('updated_at')
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
})

export type UserPreference = typeof userPreferences.$inferSelect
export type NewUserPreference = typeof userPreferences.$inferInsert
export type AppSetting = typeof appSettings.$inferSelect
export type NewAppSetting = typeof appSettings.$inferInsert
