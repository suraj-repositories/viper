import { boolean, index, pgTable, primaryKey, text, uuid, varchar } from 'drizzle-orm/pg-core'
import { timestamps, utcTimestamp, uuidPrimaryKey } from './helpers'
import { users } from './users'

export const roles = pgTable(
  'roles',
  {
    id: uuidPrimaryKey(),
    name: varchar('name', { length: 64 }).notNull(),
    slug: varchar('slug', { length: 64 }).notNull().unique(),
    description: text('description'),
    isSystem: boolean('is_system').default(false).notNull(),
    ...timestamps,
  },
  (table) => [index('roles_is_system_idx').on(table.isSystem)],
)

export const permissions = pgTable(
  'permissions',
  {
    id: uuidPrimaryKey(),
    name: varchar('name', { length: 100 }).notNull(),
    slug: varchar('slug', { length: 100 }).notNull().unique(),
    module: varchar('module', { length: 64 }).notNull(),
    description: text('description'),
    createdAt: utcTimestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('permissions_module_idx').on(table.module)],
)

export const userRoles = pgTable(
  'user_roles',
  {
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    roleId: uuid('role_id')
      .notNull()
      .references(() => roles.id, { onDelete: 'cascade' }),
    assignedAt: utcTimestamp('assigned_at').defaultNow().notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.roleId] }),
    index('user_roles_role_id_idx').on(table.roleId),
  ],
)

export const rolePermissions = pgTable(
  'role_permissions',
  {
    roleId: uuid('role_id')
      .notNull()
      .references(() => roles.id, { onDelete: 'cascade' }),
    permissionId: uuid('permission_id')
      .notNull()
      .references(() => permissions.id, { onDelete: 'cascade' }),
    assignedAt: utcTimestamp('assigned_at').defaultNow().notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.roleId, table.permissionId] }),
    index('role_permissions_permission_id_idx').on(table.permissionId),
  ],
)

export type Role = typeof roles.$inferSelect
export type NewRole = typeof roles.$inferInsert
export type Permission = typeof permissions.$inferSelect
export type NewPermission = typeof permissions.$inferInsert
