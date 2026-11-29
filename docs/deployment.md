# Deployment Guide

## Docker Compose (Recommended)

```bash
cp .env.example .env
docker compose up -d --build
```

Services included in `docker-compose.yml`:

- **app** (`http://localhost:3000`) — Nuxt 4 production server
- **postgres** (`localhost:5432`) — PostgreSQL 16
- **mailpit** (`http://localhost:8025`) — Local SMTP & webmail UI for testing emails

## Standalone Docker

```bash
docker build -t viper:latest .
docker run -d -p 3000:3000 --env-file .env viper:latest
```

Set `AUTO_MIGRATE=true` when using `scripts/start.sh` to automatically apply Drizzle migrations before starting Nitro.

## VPS / Node.js Hosting

```bash
pnpm install --frozen-lockfile
pnpm run db:migrate
pnpm run build
node .output/server/index.mjs
```

Ensure `NODE_ENV=production`, `NUXT_PUBLIC_APP_URL` matches your HTTPS domain, and `AUTH_SESSION_SECRET` / `AUTH_TOTP_ENCRYPTION_KEY` are strong 32+ character secrets.
