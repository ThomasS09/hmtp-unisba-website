# Panduan Mengurus Website HMTP UNISBA

Halaman depan terdiri dari 8 blok berurutan. Setiap blok punya SATU tempat
pengisian di admin. Kalau bingung mengubah sesuatu, cari bloknya di tabel ini,
jangan cari di kode.

## Peta blok halaman depan → tab admin

| No | Blok di halaman depan | Diisi dari tab admin | Yang diisi |
|----|----------------------|----------------------|------------|
| 1 | Beranda (atas, nama himpunan + tombol) | **Beranda** | Label, judul, deskripsi, nama 2 tombol |
| 2 | Sejarah | Profil & Narasi → **Sejarah** + **Timeline Sejarah** | Paragraf pembuka + kartu perjalanan sejarah (tahun, judul, tanggal/lokasi, deskripsi, **foto kartu**) |
| 3 | Arti Logo | Profil & Narasi → **Arti Logo** + **Elemen Logo** | Paragraf pembuka + kartu arti lambang (nama, emoji ikon, arti) |
| 4 | Visi & Misi | Profil & Narasi → **Visi** / **Misi** | Butir visi & misi |
| 5 | Kabinet & Struktur | Kabinet (nama + periode + **logo**) + Profil & Narasi → **Sambutan** + Pengurus + Bidang | Nama kabinet, logo kabinet, sambutan, foto & jabatan pengurus, daftar bidang (nama, ikon, penjelasan) |
| 6 | Program Kerja | Proker & Aker | Nama proker/aker, bidang, status, gambar (opsional) |
| 7 | Berita & Artikel | Kelola Berita & Artikel | Judul, kategori, isi, **waktu baca**, **gradasi kartu** |
| 8 | Aspirasi & Kontak | Kontak & Medsos (+ Kotak Aspirasi untuk pesan masuk) | Email, website, **nomor WhatsApp humas**, **tautan Google Form**, **alamat sekretariat**, Instagram, TikTok, YouTube |

Catatan: isi yang **kosong** akan menampilkan teks bawaan program. Jadi kalau
salah, cukup kosongkan / isi ulang — halaman tidak akan rusak.

## Urutan kerja yang aman (sekali setup, 7 langkah)

1. **Kabinet** — isi nama kabinet + periode (contoh: "Adhikara Karsa", "2026/2027") dan unggah logo kabinet.
2. **Profil & Narasi → Sambutan** — 1 paragraf tentang kabinet yang menjabat.
3. **Profil & Narasi → Visi** lalu **Misi** — satu butir satu kalimat.
4. **Bidang** — daftar bidang kerja (Kesekretariatan, Medkominfo, dst).
5. **Pengurus** — foto, nama, jabatan, NPM (tampil di kartu publik), kelompok
   (Pengurus Inti / Ketua Bidang).
   Ada pilihan kabinet di kanan atas: pakai itu untuk membuka kabinet arsip dan
   memperbaiki pengurusnya tanpa harus mengaktifkan kabinet tersebut.
6. **Proker & Aker** — program kerja per bidang.
7. **Kontak & Medsos** — jalan terakhir, lalu cek halaman depan.

## Aturan supaya tidak kacau lagi

- Satu blok halaman = satu tab. Tidak ada teks yang diubah di dua tempat.
- Ubah satu hal, simpan, lalu lihat halaman depan. Jangan ubah 5 tab sekaligus.
- Tombol **Hapus** hanya untuk butir yang salah, bukan untuk merapikan.
- Setelah simpan, halaman depan memakai data terbaru tanpa perlu build ulang.
- Kalau halaman tampak "kosong" setelah perubahan: hard reload (Ctrl+Shift+R)
  — browser kadang masih menyimpan versi lama.
- Kalau admin bilang "Tidak bisa menghubungi server", berarti backend mati.
  Nyalakan `php artisan serve` di folder `backend`.
- Kolom **Judul** pada Timeline Sejarah dan Elemen Logo wajib diisi; tanpa judul
  kartunya kosong, jadi admin menolak menyimpan.
- Lampiran gambar proker/aker (opsional) muncul sebagai gambar di kartu
  Program Kerja pada halaman depan; tanpa gambar kartunya tetap rapi.
- Satu akun hanya bisa dipakai di satu tempat. Login di HP akan mengeluarkan
  sesi di laptop (dan sebaliknya) — bukan kerusakan, cukup login ulang.

## Sudah semua bisa diubah dari admin

Seluruh teks 8 blok di atas kini ada tempatnya di admin.
Halaman Kebijakan Privasi otomatis memakai email dari tab Kontak & Medsos,
jadi tidak perlu diubah terpisah. Yang tetap di kode
hanya urutan blok dan desain tampilan — bukan isi.

Tombol "Hapus" pada Beranda/Timeline/Elemen Logo tidak ada; kosongkan kolomnya
maka halaman otomatis memakai teks bawaan.