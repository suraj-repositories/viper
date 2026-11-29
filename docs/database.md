# Database & Drizzle ORM

Viper uses **PostgreSQL** with **Drizzle ORM** (`server/db/schema/`).

## Schema Overview (17 Tables)

- **Users & Profiles:** `users`, `user_profiles`
- **Authentication & Sessions:** `sessions`, `oauth_accounts`, `email_verification_tokens`, `password_reset_tokens`, `two_factor_auth`, `recovery_codes`
- **RBAC:** `roles`, `permissions`, `user_roles`, `role_permissions`
- **Settings & Preferences:** `user_preferences`, `app_settings`
- **Logs & Notifications:** `notifications`, `audit_logs`, `login_history`

## Common Commands

- `pnpm run db:generate` — Generate SQL migrations from schema changes into `server/db/migrations/`.
- `pnpm run db:migrate` — Apply pending migrations to PostgreSQL.
- `pnpm run db:push` — Push schema directly in development.
- `pnpm run db:studio` — Open Drizzle Studio GUI.
- `pnpm run db:seed` — Run idempotent seed script (`server/db/seeds/index.ts`).

## Backup Tips

```bash
pg_dump "$DATABASE_URL" --format=custom --file=viper-backup.dump
```
