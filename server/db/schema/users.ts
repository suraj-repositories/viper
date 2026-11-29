import { index, pgEnum, pgTable, text, uuid, varchar } from 'drizzle-orm/pg-core'
import { timestamps, utcTimestamp, uuidPrimaryKey } from './helpers'

export const userStatusEnum = pgEnum('user_status', ['active', 'pending', 'suspended'])

export const users = pgTable(
  'users',
  {
    id: uuidPrimaryKey(),
    email: varchar('email', { length: 255 }).notNull().unique(),
    username: varchar('username', { length: 64 }).notNull().unique(),
    passwordHash: text('password_hash'),
    status: userStatusEnum('status').default('pending').notNull(),
    emailVerifiedAt: utcTimestamp('email_verified_at'),
    deletedAt: utcTimestamp('deleted_at'),
    ...timestamps,
  },
  (table) => [
    index('users_status_idx').on(table.status),
    index('users_deleted_at_idx').on(table.deletedAt),
  ],
)

export const userProfiles = pgTable('user_profiles', {
  userId: uuid('user_id')
    .primaryKey()
    .references(() => users.id, { onDelete: 'cascade' }),
  fullName: varchar('full_name', { length: 120 }),
  avatarUrl: text('avatar_url'),
  phone: varchar('phone', { length: 32 }),
  bio: text('bio'),
  timezone: varchar('timezone', { length: 64 }).default('UTC').notNull(),
  language: varchar('language', { length: 16 }).default('en').notNull(),
  ...timestamps,
})

export type User = typeof users.$inferSelect
export type NewUser = typeof users.$inferInsert
export type UserProfile = typeof userProfiles.$inferSelect
export type NewUserProfile = typeof userProfiles.$inferInsert
