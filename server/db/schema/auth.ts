import { boolean, index, pgTable, text, uniqueIndex, uuid, varchar } from 'drizzle-orm/pg-core'
import { timestamps, utcTimestamp, uuidPrimaryKey } from './helpers'
import { users } from './users'

export const oauthAccounts = pgTable(
  'oauth_accounts',
  {
    id: uuidPrimaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    provider: varchar('provider', { length: 32 }).notNull(),
    providerAccountId: varchar('provider_account_id', { length: 255 }).notNull(),
    accessToken: text('access_token'),
    refreshToken: text('refresh_token'),
    expiresAt: utcTimestamp('expires_at'),
    ...timestamps,
  },
  (table) => [
    uniqueIndex('oauth_accounts_provider_account_idx').on(table.provider, table.providerAccountId),
    index('oauth_accounts_user_id_idx').on(table.userId),
  ],
)

export const emailVerificationTokens = pgTable(
  'email_verification_tokens',
  {
    id: uuidPrimaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    tokenHash: varchar('token_hash', { length: 128 }).notNull().unique(),
    expiresAt: utcTimestamp('expires_at').notNull(),
    usedAt: utcTimestamp('used_at'),
    createdAt: utcTimestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('email_verification_tokens_user_id_idx').on(table.userId),
    index('email_verification_tokens_expires_at_idx').on(table.expiresAt),
  ],
)

export const passwordResetTokens = pgTable(
  'password_reset_tokens',
  {
    id: uuidPrimaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    tokenHash: varchar('token_hash', { length: 128 }).notNull().unique(),
    expiresAt: utcTimestamp('expires_at').notNull(),
    usedAt: utcTimestamp('used_at'),
    createdAt: utcTimestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('password_reset_tokens_user_id_idx').on(table.userId),
    index('password_reset_tokens_expires_at_idx').on(table.expiresAt),
  ],
)

export const twoFactorAuth = pgTable('two_factor_auth', {
  id: uuidPrimaryKey(),
  userId: uuid('user_id')
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: 'cascade' }),
  secretEncrypted: text('secret_encrypted').notNull(),
  enabled: boolean('enabled').default(false).notNull(),
  verifiedAt: utcTimestamp('verified_at'),
  ...timestamps,
})

export const recoveryCodes = pgTable(
  'recovery_codes',
  {
    id: uuidPrimaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    codeHash: varchar('code_hash', { length: 128 }).notNull(),
    usedAt: utcTimestamp('used_at'),
    createdAt: utcTimestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('recovery_codes_user_id_idx').on(table.userId)],
)

export type OAuthAccount = typeof oauthAccounts.$inferSelect
export type NewOAuthAccount = typeof oauthAccounts.$inferInsert
export type EmailVerificationToken = typeof emailVerificationTokens.$inferSelect
export type NewEmailVerificationToken = typeof emailVerificationTokens.$inferInsert
export type PasswordResetToken = typeof passwordResetTokens.$inferSelect
export type NewPasswordResetToken = typeof passwordResetTokens.$inferInsert
export type TwoFactorAuth = typeof twoFactorAuth.$inferSelect
export type NewTwoFactorAuth = typeof twoFactorAuth.$inferInsert
export type RecoveryCode = typeof recoveryCodes.$inferSelect
export type NewRecoveryCode = typeof recoveryCodes.$inferInsert
