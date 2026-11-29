import { index, jsonb, pgEnum, pgTable, text, uuid, varchar } from 'drizzle-orm/pg-core'
import { utcTimestamp, uuidPrimaryKey } from './helpers'
import { users } from './users'

export const notificationTypeEnum = pgEnum('notification_type', [
  'info',
  'success',
  'warning',
  'error',
  'security',
])

export const loginStatusEnum = pgEnum('login_status', [
  'success',
  'failed_password',
  'failed_2fa',
  'locked',
  'oauth_success',
])

export const notifications = pgTable(
  'notifications',
  {
    id: uuidPrimaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    title: varchar('title', { length: 160 }).notNull(),
    message: text('message').notNull(),
    type: notificationTypeEnum('type').default('info').notNull(),
    link: varchar('link', { length: 255 }),
    readAt: utcTimestamp('read_at'),
    createdAt: utcTimestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('notifications_user_id_idx').on(table.userId),
    index('notifications_read_at_idx').on(table.readAt),
    index('notifications_created_at_idx').on(table.createdAt),
  ],
)

export const auditLogs = pgTable(
  'audit_logs',
  {
    id: uuidPrimaryKey(),
    actorId: uuid('actor_id').references(() => users.id, { onDelete: 'set null' }),
    action: varchar('action', { length: 100 }).notNull(),
    resource: varchar('resource', { length: 64 }).notNull(),
    resourceId: varchar('resource_id', { length: 128 }),
    metadata: jsonb('metadata').$type<Record<string, unknown>>(),
    ipAddress: varchar('ip_address', { length: 64 }),
    createdAt: utcTimestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('audit_logs_actor_id_idx').on(table.actorId),
    index('audit_logs_resource_idx').on(table.resource),
    index('audit_logs_created_at_idx').on(table.createdAt),
  ],
)

export const loginHistory = pgTable(
  'login_history',
  {
    id: uuidPrimaryKey(),
    userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
    emailAttempted: varchar('email_attempted', { length: 255 }).notNull(),
    status: loginStatusEnum('status').notNull(),
    ipAddress: varchar('ip_address', { length: 64 }),
    userAgent: text('user_agent'),
    location: varchar('location', { length: 128 }),
    createdAt: utcTimestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('login_history_user_id_idx').on(table.userId),
    index('login_history_created_at_idx').on(table.createdAt),
  ],
)

export type Notification = typeof notifications.$inferSelect
export type NewNotification = typeof notifications.$inferInsert
export type AuditLog = typeof auditLogs.$inferSelect
export type NewAuditLog = typeof auditLogs.$inferInsert
export type LoginHistoryEntry = typeof loginHistory.$inferSelect
export type NewLoginHistoryEntry = typeof loginHistory.$inferInsert
