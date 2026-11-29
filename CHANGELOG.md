# Changelog

All notable changes to **Viper** will be documented in this file.

## [1.0.0] - 2026-11-29

### Added

- Nuxt 4 full-stack architecture with TypeScript strict mode, ESLint, Prettier, Husky, and Commitlint.
- PostgreSQL + Drizzle ORM schema (17 normalized tables), migrations, and idempotent seed script.
- Reusable UI design system (`AppDataTable`, `AppChart`, `AppMap`, `AppModal`, `AppDrawer`, `AppAvatarUpload`, `AppCommandPalette`, `AppNotificationCenter`, `AppMetricCard`).
- SSR-safe Multi-Theme Engine with 9 predefined palettes, custom hex picker, font/radius/density/sidebar customization, and PostgreSQL sync.
- Full authentication lifecycle: Argon2id, HTTP-only sliding sessions, email verification, password reset, Google/GitHub OAuth, and TOTP 2FA with recovery codes.
- RBAC module with roles, permissions, and interactive Role × Permission matrix.
- User Management module with bulk actions, soft-delete/restore, avatar upload, and CSV export.
- Profile, Security, Appearance, Notifications, and Application Settings (including Maintenance Mode).
- Real-time SSE notifications and PII-redacted Audit Logs with CSV/JSON export.
- Vitest unit/integration suites and Playwright E2E/responsive/accessibility suites.
