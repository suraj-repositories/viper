# Authentication & 2FA

## Session Lifecycle

- Sessions are stored in PostgreSQL (`sessions` table) with a 32-byte random token hashed via SHA-256.
- Cookies are `HttpOnly`, `SameSite=Lax`, and `Secure` in production.
- `server/middleware/auth.ts` validates sessions on each request and performs sliding-window rotation when less than 50% of the session lifetime remains.

## Two-Factor Authentication (TOTP)

1. `POST /api/auth/2fa/setup` generates a TOTP secret, encrypts it with AES-256-GCM, and returns a QR code data URL.
2. `POST /api/auth/2fa/enable` verifies the 6-digit code and returns 8 single-use recovery codes (stored hashed via SHA-256).
3. During login, if 2FA is enabled, a signed `viper_2fa_pending` cookie is issued and the user is routed to `/auth/two-factor` to complete `POST /api/auth/2fa/verify`.

## OAuth Providers

- Google (`/api/auth/oauth/google`) and GitHub (`/api/auth/oauth/github`) use CSRF `state` cookies (`viper_oauth_state`) and support linking to existing accounts.
