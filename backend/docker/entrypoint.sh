#!/bin/sh
# Start container: sesuaikan Apache dengan $PORT dari Railway, lalu jalankan
# migrasi sekali (staging saja; hapus baris migrate kalau sudah produksi stabil).
set -e

PORT="${PORT:-8080}"
sed -ri "s/^Listen .*/Listen ${PORT}/" /etc/apache2/ports.conf
sed -ri "s/:80>/:${PORT}>/" /etc/apache2/sites-available/000-default.conf

# Apache menolak start kalau lebih dari satu MPM aktif ("More than one MPM
# loaded"). Sisakan prefork saja sebelum start.
for m in /etc/apache2/mods-enabled/mpm_event.load /etc/apache2/mods-enabled/mpm_worker.load; do
  if [ -f "$m" ]; then rm -f "$m" "${m%.load}.conf"; fi
done

# Volume Railway di-mount ke sini; symlink public/storage tidak ikut tersimpan
# di image, jadi dibuat ulang setiap start (aman diulang).
mkdir -p storage/app/public/pengurus storage/framework/cache storage/framework/sessions \
         storage/framework/views storage/logs bootstrap/cache
rm -rf public/storage
php artisan storage:link >/dev/null 2>&1 || ln -sfn ../storage/app/public public/storage || true
chown -R www-data:www-data storage bootstrap/cache 2>/dev/null || true

# Cache konfigurasi hanya kalau variabel wajib sudah ada; kalau belum, biarkan
# aplikasi gagal dengan pesan yang jelas alih-alih error 500 tanpa sebab.
if [ -n "$APP_KEY" ]; then
  php artisan config:cache >/dev/null 2>&1 || true
  php artisan route:cache >/dev/null 2>&1 || true
fi

# MIGRATE_ON_START=1 → jalankan migrasi + seed data awal saat deploy.
if [ "$MIGRATE_ON_START" = "1" ]; then
  php artisan migrate --force
  php artisan db:seed --force || true
fi

exec apache2-foreground
