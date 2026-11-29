#!/bin/sh
set -e

if [ "$AUTO_MIGRATE" = "true" ]; then
  echo "[viper] Running database migrations..."
  npx drizzle-kit migrate
fi

echo "[viper] Starting Nuxt 4 server..."
exec node .output/server/index.mjs
