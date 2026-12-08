#!/usr/bin/env bash
# Deploy staging: Railway (API+Postgres) + Vercel (frontend).
# Prasyarat: isi .env.deploy.local dengan RAILWAY_TOKEN dan VERCEL_TOKEN.
# Skrip ini idempoten sebisa mungkin: kalau project sudah ada, dipakai ulang.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT"

[ -f .env.deploy.local ] || { echo "GAGAL: .env.deploy.local tidak ada"; exit 1; }
set -a; . ./.env.deploy.local; set +a

[ -n "${RAILWAY_TOKEN:-}" ] || { echo "GAGAL: RAILWAY_TOKEN kosong"; exit 1; }
[ -n "${VERCEL_TOKEN:-}" ] || { echo "GAGAL: VERCEL_TOKEN kosong"; exit 1; }

command -v railway >/dev/null || { echo "GAGAL: railway CLI belum terpasang (npm i -g @railway/cli)"; exit 1; }
command -v vercel  >/dev/null || { echo "GAGAL: vercel CLI belum terpasang (npm i -g vercel)"; exit 1; }

LOG="$ROOT/staging-deploy.log"
: > "$LOG"
say() { echo "==> $*" | tee -a "$LOG"; }
run() { echo "+ $*" >> "$LOG"; "$@" >> "$LOG" 2>&1; }

# --- 1. APP_KEY baru untuk staging (sekali per deploy, disimpan di log lokal)
APP_KEY="${STAGING_APP_KEY:-}"
if [ -z "$APP_KEY" ]; then
  APP_KEY="base64:$(openssl rand -base64 32 | tr -d '\n')"
fi

ADMIN_PASSWORD="${STAGING_ADMIN_PASSWORD:-$(openssl rand -base64 18 | tr -d '\n/=' | cut -c1-18)}"

# --- 2. Railway: project + service
say "Railway: cek login"
run railway whoami

say "Railway: buat/ambil project"
if ! railway status >> "$LOG" 2>&1; then
  run railway init --name hmtp-unisba-staging
fi

say "Railway: tambah Postgres (dilewati bila sudah ada)"
run railway add --database postgres || true

say "Railway: set variabel API"
# DB_URL diisi dari referensi variabel Postgres Railway.
run railway variables \
  --set "APP_ENV=staging" \
  --set "APP_DEBUG=false" \
  --set "APP_KEY=$APP_KEY" \
  --set "DB_CONNECTION=pgsql" \
  --set 'DB_URL=${{Postgres.DATABASE_URL}}' \
  --set "SESSION_DRIVER=file" \
  --set "CACHE_STORE=file" \
  --set "QUEUE_CONNECTION=sync" \
  --set "LOG_CHANNEL=stderr" \
  --set "ADMIN_PASSWORD=$ADMIN_PASSWORD" \
  --set "MIGRATE_ON_START=1"

say "Railway: deploy dari repo (root backend, pakai Dockerfile)"
run railway up --service backend --ci || run railway up --ci

say "Railway: ambil domain API"
API_URL="$(railway domain 2>>"$LOG" | grep -oE 'https://[a-zA-Z0-9._-]+' | head -1 || true)"
echo "API_URL=$API_URL" | tee -a "$LOG"

if [ -n "$API_URL" ]; then
  run railway variables --set "APP_URL=$API_URL"
fi

# --- 3. Vercel
say "Vercel: deploy frontend"
cd frontend
VERCEL_ARGS=(--prod --yes --token "$VERCEL_TOKEN")
if [ -n "$API_URL" ]; then
  VERCEL_ARGS+=(--build-env "VITE_API_URL=$API_URL/api" --env "VITE_API_URL=$API_URL/api")
fi
WEB_URL="$(vercel "${VERCEL_ARGS[@]}" 2>>"$LOG" | grep -oE 'https://[a-zA-Z0-9._-]+\.vercel\.app' | head -1 || true)"
echo "WEB_URL=$WEB_URL" | tee -a ../"$LOG"
cd ..

# --- 4. CORS: izinkan domain Vercel
if [ -n "$WEB_URL" ] && [ -n "$API_URL" ]; then
  say "Railway: set CORS ke $WEB_URL lalu redeploy"
  run railway variables --set "CORS_ALLOWED_ORIGINS=$WEB_URL"
  run railway up --ci || true
fi

cat <<EOF | tee -a "$LOG"

================ RINGKASAN ================
API      : ${API_URL:-<gagal>}
Web      : ${WEB_URL:-<gagal>}
Admin    : admin@hmtpunisba.or.id
Password : $ADMIN_PASSWORD
APP_KEY  : $APP_KEY  (simpan; jangan diubah setelah data masuk)
==========================================
EOF
