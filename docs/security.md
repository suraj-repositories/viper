# Viper — Security Architecture

This document outlines the security controls implemented across **Viper**.

## 1. Authentication & Passwords

- **Password Hashing:** Argon2id (`@node-rs/argon2`, 19 MiB memory, 2 iterations, 1 parallelism). Seed scripts use `scrypt$` with random 16-byte salt and `timingSafeEqual` verification.
- **Sessions:** Stored in PostgreSQL (`sessions` table) using SHA-256 hashed 32-byte random tokens (`server/utils/tokens.ts`). Cookies are `HttpOnly`, `SameSite=Lax`, and `Secure` in production.
- **Sliding Expiration:** `server/middleware/auth.ts` refreshes `lastActiveAt` and rotates expiry when remaining lifetime drops below 50%.
- **Two-Factor Authentication:** TOTP (RFC 6238, SHA-1, 6 digits, 30s period) with secrets encrypted at rest via AES-256-GCM (`server/utils/totp.ts`) and 8 single-use SHA-256 hashed recovery codes.

## 2. CSRF, Rate Limiting & Enumeration Protection

- **CSRF Protection:** `server/middleware/csrf.ts` validates `Origin` / `Referer` / `Sec-Fetch-Site` headers on all state-changing `/api/*` requests.
- **Rate Limiting:** `server/utils/rate-limit.ts` throttles `/api/auth/login`, `/api/auth/register`, `/api/auth/forgot-password`, `/api/auth/resend-verification`, `/api/auth/reset-password`, `/api/auth/verify-email`, and `/api/auth/2fa/verify`.
- **Account Enumeration Protection:** `server/utils/security.ts` performs constant-time dummy Argon2id verification on unknown users and returns generic messages on login, forgot-password, and resend-verification.

## 3. Authorization (RBAC) & Input Validation

- **Server-Side RBAC:** All protected endpoints call `requireAuth`, `requireRole`, or `requirePermission` (`server/utils/rbac.ts`). Client-side `<AppPermissionGuard>` and `permission.ts` middleware are UX layers only.
- **Validation & SQLi Safety:** All inputs are validated via Zod (`server/utils/validation.ts`) and all queries use Drizzle ORM parameterized bindings with whitelisted sort columns.
- **Upload & XSS Safety:** `server/utils/upload.ts` validates image MIME types, magic bytes, and byte size limits. Email templates escape dynamic values (`escapeHtml`), CSV exports neutralize formula prefixes (`=`, `+`, `-`, `@`), and `AuditService` redacts sensitive metadata keys.

## 4. HTTP Security Headers

Configured in `nuxt.config.ts` (`routeRules`):

- `Content-Security-Policy`
- `Strict-Transport-Security`
- `X-Frame-Options: DENY`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`
