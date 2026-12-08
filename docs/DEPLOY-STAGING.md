# Deploy Staging — Vercel (frontend) + Railway (API + Postgres)

Panduan ini menyiapkan URL staging untuk UAT pengurus. Bukan untuk produksi
final (lihat `DEPLOY.md` untuk VPS/Nginx).

Susunan: **Vercel** menyajikan `frontend/dist` sebagai statis, **Railway**
menjalankan container Laravel (`backend/Dockerfile`) plus Postgres dan satu
volume untuk berkas unggahan.

```
pengunjung → Vercel (React statis) --fetch--> Railway (Laravel) --> Postgres
                                                    └--> Volume (foto, logo)
```

---

## 1. Deploy API ke Railway

1. Railway → **New Project** → **Deploy from GitHub repo** → pilih repo ini.
2. Pada service yang dibuat, **Settings → Source → Root Directory** = `backend`.
   Railway mendeteksi `Dockerfile` di sana; jangan biarkan Nixpacks dipakai.
3. **New → Database → Add PostgreSQL** di project yang sama. Railway membuat
   variabel `DATABASE_URL`/`PGHOST` dst. di service Postgres, bukan di service API.
4. Di service **API** → **Variables**, isi:

   | Variabel | Nilai |
   |---|---|
   | `APP_ENV` | `staging` |
   | `APP_DEBUG` | `false` |
   | `APP_KEY` | hasil `php artisan key:generate --show` |
   | `APP_URL` | `https://<domain-api>.up.railway.app` (isi setelah domain dibuat) |
   | `DB_CONNECTION` | `pgsql` |
   | `DB_URL` | `${{Postgres.DATABASE_URL}}` |
   | `CORS_ALLOWED_ORIGINS` | `https://<domain-vercel>` (isi setelah langkah 5) |
   | `ADMIN_PASSWORD` | password acak, min. 12 karakter |
   | `MIGRATE_ON_START` | `1` (jalankan migrasi + seed saat start) |
   | `SESSION_DRIVER` | `file` |
   | `CACHE_STORE` | `file` |
   | `QUEUE_CONNECTION` | `sync` |

   `DB_URL` lebih ringkas daripada lima variabel `DB_*` terpisah; Laravel
   membacanya langsung. Kalau lebih suka eksplisit, isi `DB_HOST`, `DB_PORT`,
   `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` dari tab Postgres → Connect.

5. **Settings → Networking → Generate Domain** → salin domain API.
   Isi ulang `APP_URL` dengan domain itu, lalu redeploy.
   Tanpa ini semua URL foto menunjuk ke alamat yang salah dan tampil rusak.

6. **Settings → Volumes → New Volume**, mount path `/var/www/html/storage/app/public`.
   Ini wajib: tanpa volume, foto pengurus yang diunggah hilang setiap redeploy.

7. Unggah 14 foto pengurus (tidak ada di git):

   ```bash
   railway login
   railway link
   railway run bash   # shell di container staging
   # dari mesin lokal, di terminal lain:
   railway run --service api -- \
     sh -c 'mkdir -p storage/app/public/pengurus'
   ```

   Cara paling praktis: setelah API hidup, login ke dashboard staging dan unggah
   satu per satu lewat tab **Pengurus** — 14 file, sekali saja. Alternatif cepat
   pakai `railway volume` + `scp` tidak tersedia di plan gratis.

---

## 2. Deploy frontend ke Vercel

1. Vercel → **Add New → Project** → import repo yang sama.
2. **Root Directory** = `frontend`. Framework terdeteksi Vite.
3. **Environment Variables** (Production + Preview):
   `VITE_API_URL` = `https://<domain-api>.up.railway.app/api`
4. Deploy → salin domain Vercel.
5. Kembali ke Railway, isi `CORS_ALLOWED_ORIGINS` dengan domain Vercel itu,
   lalu redeploy API.

`frontend/vercel.json` sudah memuat rewrite SPA dan header keamanan; tidak perlu
diubah.

---

## 3. Verifikasi sebelum dikirim ke pengurus

```bash
API=https://<domain-api>
WEB=https://<domain-vercel>

curl -s "$API/api/site" | grep -c '"id"'            # data masuk
curl -so /dev/null -w '%{http_code}\n' "$API/api/site"   # harus 200
curl -so /dev/null -w '%{http_code}\n' "$WEB"            # harus 200
```

Checklist manual:

- [ ] Landing page tampil, nama kabinet & periode benar
- [ ] 14 kartu pengurus menampilkan foto (bukan inisial)
- [ ] Bidang tampil dengan ikon dan penjelasan
- [ ] Berita bisa dibuka, tombol "Muat Berita Lainnya" menambah kartu
- [ ] Login admin berhasil, dashboard memuat data (bukan "Mode Demo")
- [ ] Unggah logo kabinet → muncul di Navbar/Hero/Footer
- [ ] Kirim aspirasi dari form publik → muncul di Kotak Aspirasi admin
- [ ] Ganti status aspirasi: Pending → Selesai → Arsip

---

## 4. Hal yang mudah salah

| Gejala | Sebab |
|---|---|
| Dashboard "Mode Demo" | `VITE_API_URL` salah atau CORS belum memuat domain Vercel |
| Semua foto 404 | `APP_URL` belum diisi domain Railway |
| `500` saat start | `APP_KEY` kosong, atau `DB_URL` tidak terhubung ke Postgres |
| Foto hilang setelah redeploy | Volume belum di-mount ke `storage/app/public` |
| 419/CSRF di form | `SESSION_DRIVER=file` dan `APP_URL` cocok dengan domain yang dipakai |
| Build Vercel gagal | Root Directory belum diset `frontend` |

---

## 5. Biaya

- Vercel Hobby: gratis untuk proyek non-komersial.
- Railway: trial terbatas, lalu ~$5/bulan (API + Postgres + volume dalam satu
  project). Ini satu-satunya komponen berbayar.

Untuk mematikan sementara: Railway → service → **Remove** volume/DB tidak
disarankan (data hilang). Cukup **Pause** project; URL akan mati sampai
di-resume.
