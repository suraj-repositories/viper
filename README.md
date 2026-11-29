# Viper

Production-ready, commercially reusable **Nuxt 4 Authentication & Dashboard Boilerplate** built with Vue 3, TypeScript, Nuxt UI, Tailwind CSS, Drizzle ORM, PostgreSQL, and Pinia.

## Key Features

- **Authentication & Security:** Argon2id password hashing, PostgreSQL-backed HTTP-only sessions with sliding rotation, Google & GitHub OAuth, TOTP 2FA with AES-256-GCM encrypted secrets & recovery codes, CSRF Origin protection, rate limiting, and enumeration protection.
- **Role-Based Access Control (RBAC):** Dynamic roles, module-grouped permissions, interactive Role × Permission matrix, server-side `requireRole` / `requirePermission`, and client-side `<AppPermissionGuard>` / `usePermissions()`.
- **User Management:** Server-side paginated/sortable/filterable `AppDataTable`, bulk actions, soft-delete & restore, avatar upload with canvas cropping, and formula-safe CSV export.
- **Multi-Theme Engine:** 9 predefined palettes, custom hex accent picker with contrast-safe foregrounds, Light/Dark/System modes, font/radius/density/sidebar customization, SSR-safe injection (zero FOUC), and PostgreSQL sync.
- **Dashboard, Charts & Geo Maps:** Responsive dashboard shell, `Cmd/Ctrl+K` command palette, KPI metric cards, `Chart.js` visualizations, and `d3-geo` vector world maps.
- **Notifications & Audit Logs:** Real-time SSE notifications (`NotificationService`), Nodemailer email templates, and PII-redacted `AuditService` with CSV/JSON export.

## Quick Start

```bash
# 1. Install dependencies
pnpm install

# 2. Configure environment variables
cp .env.example .env

# 3. Run database migrations & seed initial data
pnpm run db:migrate
pnpm run db:seed

# 4. Start development server
pnpm run dev
```

## Scripts

| Command                | Description                                                |
| ---------------------- | ---------------------------------------------------------- |
| `pnpm run dev`         | Start Nuxt 4 dev server                                    |
| `pnpm run build`       | Build production bundle                                    |
| `pnpm run preview`     | Preview production build                                   |
| `pnpm run typecheck`   | Run `nuxt typecheck`                                       |
| `pnpm run lint`        | Run ESLint                                                 |
| `pnpm test`            | Run Vitest unit & integration tests                        |
| `pnpm run test:e2e`    | Run Playwright E2E tests                                   |
| `pnpm run db:generate` | Generate Drizzle SQL migrations                            |
| `pnpm run db:migrate`  | Apply Drizzle SQL migrations                               |
| `pnpm run db:seed`     | Seed default roles, permissions, settings, and Super Admin |

## Documentation

- [Installation Guide](docs/installation.md)
- [Database & Drizzle](docs/database.md)
- [Authentication & 2FA](docs/authentication.md)
- [RBAC & Permissions](docs/rbac.md)
- [Multi-Theme Engine](docs/theming.md)
- [Extending Viper](docs/extending.md)
- [Testing Guide](docs/testing.md)
- [Security Architecture](docs/security.md)
