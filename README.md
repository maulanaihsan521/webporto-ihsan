# Portofolio Maulana Ihsan Rohim

[Website](https://portofoliomaulanaihsan.my.id/) untuk menampilkan karya, galeri, artikel, dan profil. Studio admin mengelola konten dengan Next.js App Router, TypeScript, Prisma, dan Supabase.

## Menjalankan secara lokal

Gunakan Node.js 22 dan npm. Siapkan konfigurasi lokal berdasarkan `.env.example`. Gunakan basis data dan bucket pengujian untuk percobaan yang mengubah data. Simpan kunci khusus server di pengelola rahasia deployment atau berkas lokal yang diabaikan Git.

```sh
npm ci
npm run dev
```

Buka [situs lokal](http://localhost:3000). Proses instalasi menghasilkan Prisma Client. Pengujian antarmuka tidak membutuhkan migrasi skema.

## Memeriksa perubahan

| Perintah | Tujuan |
| --- | --- |
| `npm run check:core` | Uji normalisasi URL, kebijakan asal permintaan, dan validasi formulir aset |
| `npm run typecheck` | Periksa tipe TypeScript |
| `npm run lint` | Periksa kode dengan ESLint |
| `npm audit` | Periksa advisori dependensi dari registri npm |
| `npm run build` | Hasilkan build produksi |

Setelah build, jalankan `npm start`. Di terminal kedua, jalankan `npm run check:site`. Pemeriksaan ini hanya membaca sitemap, feed RSS, robots.txt, halaman publik, dan header respons. Gunakan `npm run check:site -- https://portofoliomaulanaihsan.my.id` untuk memeriksa rilis yang telah tayang.

Pemeriksaan situs mengharapkan URL utama produksi dan konten publik yang tersedia. Periksa juga jumlah URL yang terbit karena sitemap dapat memakai daftar halaman tetap selama gangguan basis data.

## Panduan rilis

Lihat [pemeriksaan kualitas dan keamanan](docs/kualitas.md) untuk cakupan uji, pembatasan akses, bukti yang perlu disimpan, dan cara menangani kegagalan.
