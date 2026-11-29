# Installation Guide

## Prerequisites

- **Node.js:** `^22.21.0 || ^24.11.0 || >=26.0.0` (LTS recommended)
- **pnpm:** `>=10.x`
- **PostgreSQL:** `>=15.x`

## Setup Steps

1. **Install dependencies:**

   ```bash
   pnpm install
   ```

2. **Configure environment variables:**

   ```bash
   cp .env.example .env
   ```

   Set `DATABASE_URL`, `AUTH_SESSION_SECRET`, `AUTH_TOTP_ENCRYPTION_KEY`, and optionally OAuth & SMTP credentials.

3. **Initialize the database:**

   ```bash
   pnpm run db:migrate
   pnpm run db:seed
   ```

   The default seeded Super Admin credentials can be customized via `SEED_ADMIN_EMAIL`, `SEED_ADMIN_USERNAME`, and `SEED_ADMIN_PASSWORD` before running `db:seed`.

4. **Run the development server:**
   ```bash
   pnpm run dev
   ```
