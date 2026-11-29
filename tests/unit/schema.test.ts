import { getTableName } from 'drizzle-orm'
import { describe, expect, it } from 'vitest'
import * as schema from '../../server/db/schema'

describe('database schema', () => {
  it('defines all 17 core PostgreSQL tables', () => {
    const tableNames = [
      getTableName(schema.users),
      getTableName(schema.userProfiles),
      getTableName(schema.sessions),
      getTableName(schema.roles),
      getTableName(schema.permissions),
      getTableName(schema.userRoles),
      getTableName(schema.rolePermissions),
      getTableName(schema.oauthAccounts),
      getTableName(schema.emailVerificationTokens),
      getTableName(schema.passwordResetTokens),
      getTableName(schema.twoFactorAuth),
      getTableName(schema.recoveryCodes),
      getTableName(schema.userPreferences),
      getTableName(schema.notifications),
      getTableName(schema.auditLogs),
      getTableName(schema.loginHistory),
      getTableName(schema.appSettings),
    ]

    expect(new Set(tableNames).size).toBe(17)
  })
})
