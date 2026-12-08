# Website HMTP UNISBA

Situs resmi Himpunan Mahasiswa Teknik Pertambangan UNISBA: halaman publik
(profil, sejarah, arti logo, struktur kabinet, proker, berita, kotak aspirasi)
dan dashboard admin untuk mengurus semuanya tanpa mengubah kode.

- `frontend/` — React + TypeScript + Vite + Tailwind
- `backend/` — Laravel 12 + Sanctum, kontrak API di `backend/openapi.yaml`
- `docs/DEPLOY.md` — langkah produksi (Nginx, PHP-FPM, deploy)
- `PANDUAN_ADMIN.md` — panduan pengurus mengisi konten lewat dashboard

## Menjalankan di lokal

Butuh PHP 8.2+, Composer, Node 20+, dan MySQL.

```bash
# backend
cd backend
composer install
cp .env.example .env
php artisan key:generate
# isi DB_* di .env, lalu:
php artisan migrate --seed
php artisan storage:link        # wajib: foto pengurus & logo kabinet
php artisan serve               # http://localhost:8000

# frontend (terminal lain)
cd frontend
npm install
npm run dev                     # http://localhost:3000
```

Login admin: `admin@hmtpunisba.or.id`. Kalau `ADMIN_PASSWORD` belum diisi,
seeder membuat password acak dan menampilkannya sekali di terminal — catat saat
itu. Di produksi `ADMIN_PASSWORD` wajib diisi sebelum `db:seed`.

`CORS_ALLOWED_ORIGINS` di `backend/.env` harus memuat alamat frontend
(default sudah termasuk `localhost:3000`). Kalau port dev berbeda, tambahkan.

## Ganti periode kepengurusan

Semua dari dashboard, tanpa coding:

1. Tab **Kabinet** → buat kabinet baru (nama + periode), unggah logo, centang
   aktif. Kabinet lama otomatis jadi arsip.
2. Tab **Pengurus** dan **Proker & Aker** punya pemilih kabinet — arsip masih
   bisa dibuka untuk diperbaiki tanpa diaktifkan.
3. Tab **Profil & Narasi**, **Bidang**, **Berita**, **Kontak & Medsos** untuk
   sisanya (visi/misi, sambutan, foto timeline, ikon bidang, nomor humas,
   tautan Google Form, alamat sekretariat).

## Pemeriksaan

```bash
cd backend && php artisan test      # 75 test
cd frontend && npm run typecheck && npm run lint && npm test -- --run && npm run build
```

## Deploy

Ikuti `docs/DEPLOY.md`. Ringkasnya: `composer install --no-dev`, `php artisan
migrate --force`, `php artisan storage:link`, `npm run build` di frontend, lalu
sajikan `frontend/dist` sebagai statis dan teruskan `/api/*` ke Laravel.
Pastikan `APP_DEBUG=false` dan `APP_ENV=production`.
