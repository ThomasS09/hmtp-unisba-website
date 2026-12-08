#!/bin/sh
# Start container: sesuaikan Apache dengan $PORT dari Railway, lalu jalankan
# migrasi sekali (staging saja; hapus baris migrate kalau sudah produksi stabil).
set -e

PORT="${PORT:-8080}"
sed -ri "s/^Listen .*/Listen ${PORT}/" /etc/apache2/ports.conf
sed -ri "s/:80>/:${PORT}>/" /etc/apache2/sites-available/000-default.conf

# Volume Railway di-mount ke sini; symlink public/storage tidak ikut tersimpan
# di image, jadi dibuat ulang setiap start (aman diulang).
php artisan storage:link --force || true

# Cache konfigurasi hanya kalau variabel wajib sudah ada; kalau belum, biarkan
# aplikasi gagal dengan pesan yang jelas alih-alih error 500 tanpa sebab.
if [ -n "$APP_KEY" ]; then
  php artisan config:cache
  php artisan route:cache
fi

# MIGRATE_ON_START=1 → jalankan migrasi + seed data awal saat deploy.
if [ "$MIGRATE_ON_START" = "1" ]; then
  php artisan migrate --force
  php artisan db:seed --force || true
fi

exec apache2-foreground
