import { index, pgTable, text, uuid, varchar } from 'drizzle-orm/pg-core'
import { utcTimestamp, uuidPrimaryKey } from './helpers'
import { users } from './users'

export const sessions = pgTable(
  'sessions',
  {
    id: uuidPrimaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    tokenHash: varchar('token_hash', { length: 128 }).notNull().unique(),
    ipAddress: varchar('ip_address', { length: 64 }),
    userAgent: text('user_agent'),
    deviceName: varchar('device_name', { length: 128 }),
    expiresAt: utcTimestamp('expires_at').notNull(),
    lastActiveAt: utcTimestamp('last_active_at').defaultNow().notNull(),
    createdAt: utcTimestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('sessions_user_id_idx').on(table.userId),
    index('sessions_expires_at_idx').on(table.expiresAt),
  ],
)

export type Session = typeof sessions.$inferSelect
export type NewSession = typeof sessions.$inferInsert
