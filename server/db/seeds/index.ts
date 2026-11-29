import { randomBytes, scryptSync } from 'node:crypto'
import { eq } from 'drizzle-orm'
import { closeDb, withTransaction } from '../index'
import {
  appSettings,
  permissions,
  rolePermissions,
  roles,
  userProfiles,
  userRoles,
  users,
} from '../schema'

const DEFAULT_PERMISSIONS = [
  {
    name: 'View Dashboard',
    slug: 'dashboard:read',
    module: 'dashboard',
    description: 'Access dashboard overview',
  },
  {
    name: 'View Analytics',
    slug: 'analytics:read',
    module: 'dashboard',
    description: 'Access deep-dive analytics',
  },
  {
    name: 'View Users',
    slug: 'users:read',
    module: 'users',
    description: 'List and view user profiles',
  },
  {
    name: 'Create Users',
    slug: 'users:create',
    module: 'users',
    description: 'Create new user accounts',
  },
  {
    name: 'Update Users',
    slug: 'users:update',
    module: 'users',
    description: 'Edit user details and status',
  },
  {
    name: 'Delete Users',
    slug: 'users:delete',
    module: 'users',
    description: 'Deactivate or delete users',
  },
  { name: 'View Roles', slug: 'roles:read', module: 'roles', description: 'List and view roles' },
  {
    name: 'Manage Roles',
    slug: 'roles:manage',
    module: 'roles',
    description: 'Create, edit, and delete custom roles',
  },
  {
    name: 'View Permissions',
    slug: 'permissions:read',
    module: 'permissions',
    description: 'View permission registry and matrix',
  },
  {
    name: 'View Audit Logs',
    slug: 'audit:read',
    module: 'audit',
    description: 'Inspect system audit trail',
  },
  {
    name: 'Export Audit Logs',
    slug: 'audit:export',
    module: 'audit',
    description: 'Export audit logs to CSV/JSON',
  },
  {
    name: 'Manage Settings',
    slug: 'settings:manage',
    module: 'settings',
    description: 'Update global application settings',
  },
] as const

const DEFAULT_ROLES = [
  {
    name: 'Super Admin',
    slug: 'super-admin',
    description: 'Full unrestricted system access',
    isSystem: true,
    permissionSlugs: DEFAULT_PERMISSIONS.map((p) => p.slug),
  },
  {
    name: 'Admin',
    slug: 'admin',
    description: 'Administrative access to users, roles, and audit logs',
    isSystem: true,
    permissionSlugs: [
      'dashboard:read',
      'analytics:read',
      'users:read',
      'users:create',
      'users:update',
      'users:delete',
      'roles:read',
      'roles:manage',
      'permissions:read',
      'audit:read',
      'audit:export',
    ],
  },
  {
    name: 'Manager',
    slug: 'manager',
    description: 'Manage team members and view analytics',
    isSystem: true,
    permissionSlugs: ['dashboard:read', 'analytics:read', 'users:read', 'users:update'],
  },
  {
    name: 'User',
    slug: 'user',
    description: 'Standard authenticated user',
    isSystem: true,
    permissionSlugs: ['dashboard:read'],
  },
] as const

const DEFAULT_APP_SETTINGS: Array<{ key: string; valueJson: unknown }> = [
  { key: 'app.name', valueJson: 'Viper' },
  { key: 'app.allowRegistration', valueJson: true },
  { key: 'app.requireEmailVerification', valueJson: true },
  { key: 'app.defaultRole', valueJson: 'user' },
  { key: 'app.defaultTheme', valueJson: 'Monochrome' },
  { key: 'app.maintenanceMode', valueJson: false },
]

function hashSeedPassword(password: string): string {
  const salt = randomBytes(16).toString('hex')
  const derived = scryptSync(password, salt, 64).toString('hex')
  return `scrypt$${salt}$${derived}`
}

export async function runSeeds(): Promise<void> {
  await withTransaction(async (tx) => {
    // 1. Seed permissions
    await tx
      .insert(permissions)
      .values([...DEFAULT_PERMISSIONS])
      .onConflictDoNothing({
        target: permissions.slug,
      })

    const allPermissions = await tx.select().from(permissions)
    const permissionIdBySlug = new Map(allPermissions.map((p) => [p.slug, p.id]))

    // 2. Seed roles and role_permissions
    for (const roleDef of DEFAULT_ROLES) {
      await tx
        .insert(roles)
        .values({
          name: roleDef.name,
          slug: roleDef.slug,
          description: roleDef.description,
          isSystem: roleDef.isSystem,
        })
        .onConflictDoNothing({ target: roles.slug })

      const [roleRecord] = await tx.select().from(roles).where(eq(roles.slug, roleDef.slug))
      if (!roleRecord) continue

      const mappings = roleDef.permissionSlugs
        .map((slug) => permissionIdBySlug.get(slug))
        .filter((permissionId): permissionId is string => Boolean(permissionId))
        .map((permissionId) => ({
          roleId: roleRecord.id,
          permissionId,
        }))

      if (mappings.length > 0) {
        await tx.insert(rolePermissions).values(mappings).onConflictDoNothing()
      }
    }

    // 3. Seed default app_settings
    for (const setting of DEFAULT_APP_SETTINGS) {
      await tx.insert(appSettings).values(setting).onConflictDoNothing({
        target: appSettings.key,
      })
    }

    // 4. Seed initial Super Admin account
    const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@viper.local'
    const adminUsername = process.env.SEED_ADMIN_USERNAME || 'superadmin'
    const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'ViperAdmin!2026'

    const [existingAdmin] = await tx.select().from(users).where(eq(users.email, adminEmail))

    let adminId = existingAdmin?.id
    if (!adminId) {
      const [createdAdmin] = await tx
        .insert(users)
        .values({
          email: adminEmail,
          username: adminUsername,
          passwordHash: hashSeedPassword(adminPassword),
          status: 'active',
          emailVerifiedAt: new Date(),
        })
        .returning({ id: users.id })

      adminId = createdAdmin?.id

      if (adminId) {
        await tx
          .insert(userProfiles)
          .values({
            userId: adminId,
            fullName: 'System Administrator',
            timezone: 'UTC',
            language: 'en',
          })
          .onConflictDoNothing()
      }
    }

    const [superAdminRole] = await tx.select().from(roles).where(eq(roles.slug, 'super-admin'))
    if (adminId && superAdminRole) {
      await tx
        .insert(userRoles)
        .values({
          userId: adminId,
          roleId: superAdminRole.id,
        })
        .onConflictDoNothing()
    }
  })
}

const isDirectExecution =
  typeof process !== 'undefined' &&
  Array.isArray(process.argv) &&
  process.argv[1]?.replace(/\\/g, '/').endsWith('server/db/seeds/index.ts')

if (isDirectExecution) {
  runSeeds()
    .then(() => {
      console.info('[seed] Database seed completed successfully.')
    })
    .catch((error) => {
      console.error('[seed] Database seed failed:', error)
      process.exitCode = 1
    })
    .finally(async () => {
      await closeDb()
    })
}
