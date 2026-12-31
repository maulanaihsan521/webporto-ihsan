# Pemeriksaan kualitas dan keamanan

Dokumen ini menjelaskan cara memeriksa perubahan situs publik dan studio admin sebelum dan sesudah rilis. Simpan bukti yang memuat data pengguna di ruang terbatas, terpisah dari repositori publik.

## Kriteria penerimaan produk

Model [ISO/IEC 25010 edisi 2023](https://www.iso.org/standard/25010) memuat sembilan karakteristik kualitas produk. [ISO/IEC 9126-1 edisi 2001](https://www.iso.org/standard/22749.html) sudah ditarik. Gunakan kolom terakhir untuk menelusuri topik dari kerangka lama. Hubungan tersebut bersifat praktis dan tidak menyatakan kesetaraan normatif.

| Karakteristik | Pemeriksaan dan bukti yang diharapkan | Topik terkait dalam 9126-1 |
| --- | --- | --- |
| Kesesuaian fungsi | Buka semua URL sitemap dan detail konten. Periksa pencarian, pengurutan, pagination, unduh CV, dan tampilan pratinjau. Bandingkan hasil dengan isi yang dipublikasikan. | Fungsionalitas |
| Efisiensi performa | Periksa ukuran transfer, prioritas gambar utama, pemuatan bertahap galeri, serta jumlah permintaan saat mengetik. Bandingkan kunjungan pertama dan ulang pada kondisi yang sama. | Efisiensi |
| Kompatibilitas | Uji mode terang dan gelap, layar sentuh serta keyboard. Periksa URL canonical, gambar berbagi dan RSS dari HTML hasil server. Catat browser dan versinya. | Interoperabilitas |
| Kemampuan interaksi | Periksa judul, label, fokus, ukuran sasaran, pembesaran teks, dan kontras. Lengkapi pemindaian otomatis dengan navigasi manual dan pembaca layar. | Kemudahan penggunaan |
| Keandalan | Simulasikan kegagalan jaringan dengan data uji. Pastikan formulir dapat dicoba ulang dan pesan sukses memerlukan respons sukses. Uji pemulihan cadangan secara terpisah. | Keandalan |
| Keamanan | Periksa izin admin di server, validasi masukan, asal permintaan, header, konfigurasi sesi dan dependensi. Tinjau izin akun penyedia secara berkala. | Keamanan dalam fungsionalitas |
| Kemudahan pemeliharaan | Jalankan pemeriksaan tipe, lint, tes, dan build dari lockfile. Pertahankan komponen tabel, metadata, dan validasi bersama. | Kemudahan pemeliharaan |
| Fleksibilitas | Pastikan tampilan tetap dapat digunakan pada lebar 320, 390, 1366, dan 1440 piksel. Uji ulang konfigurasi saat berpindah lingkungan. | Portabilitas |
| Keselamatan | Tinjau dampak kehilangan data, penghapusan massal dan informasi yang keliru. Pastikan ruang lingkup operasi jelas, tindakan berisiko dikonfirmasi dan kegagalan terlihat. | Perlu penilaian risiko terpisah |

## Prosedur rilis

1. Bandingkan cabang lokal dengan cabang tujuan. Periksa diff dan isi berkas baru. Kecualikan konfigurasi rahasia, ekspor database, cadangan, hasil uji sementara, dan CV privat.
2. Jalankan [pemeriksaan proyek](../README.md#memeriksa-perubahan). Catat revisi, tanggal, versi runtime, hasil, dan temuan yang belum ditutup.
3. Uji sesi anonim pada build lokal. Halaman yang memerlukan admin harus mengarah ke login. Uji alur perubahan data dengan akun dan data uji yang sah di lingkungan terpisah.
4. Buka menu, formulir, dialog, galeri, dan detail dengan keyboard. Gunakan Tab, Shift+Tab serta Escape. Periksa fokus kembali, perubahan tema, preferensi pengurangan animasi, dan navigasi bawah ketika menggulir.
5. Bandingkan URL dari CMS dengan sitemap, RSS, dan HTML yang dirender server. Tanggal pembaruan hanya untuk konten terkait. Ikuti panduan Google untuk [sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap), [canonical](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls) dan [nama situs](https://developers.google.com/search/docs/appearance/site-names).
6. Setelah rilis, periksa kembali situs aktif. Jika ada regresi, hentikan perubahan lanjutan, pulihkan rilis aplikasi yang terakhir terverifikasi dan uji kembali. Pulihkan data hanya dengan persetujuan pemilik dan cadangan yang telah diuji.

## Tata kelola keamanan

[ISO/IEC 27001 edisi 2022](https://www.iso.org/standard/27001) mengatur sistem manajemen keamanan informasi organisasi. Bukti teknis aplikasi hanya mencakup sebagian kebutuhan tersebut. Status sertifikasi atau kesesuaian organisasi tidak dapat disimpulkan dari pengujian kode.

| Area | Bukti yang perlu dipelihara pemilik sistem |
| --- | --- |
| Ruang lingkup dan risiko | Daftar aset, pemilik, dependensi pihak ketiga, aliran data, penilaian risiko, rencana penanganan, dan pernyataan penerapan kontrol |
| Kontrol akses | Persetujuan akses, tinjauan hak admin, autentikasi multifaktor penyedia, bukti pencabutan akses dan rotasi rahasia |
| Perubahan dan pemantauan | Hasil pengujian, tinjauan perubahan, log dengan batas retensi, penanggung jawab notifikasi, dan catatan penanganan insiden |
| Keberlangsungan | Sasaran waktu dan titik pemulihan, cadangan terlindungi, serta hasil simulasi pemulihan di lingkungan terisolasi |
| Evaluasi | Audit internal, tinjauan manajemen, tindak lanjut dan bukti perbaikan |

Jika kredensial tersebar, identifikasi layanan yang memakainya, ganti kredensial melalui penyedia, perbarui konfigurasi layanan, cabut nilai lama, lalu verifikasi operasi dan tinjau log akses. Ikuti [panduan penanganan rahasia GitHub](https://docs.github.com/en/code-security/secret-scanning/working-with-secret-scanning-and-push-protection/remediating-a-leaked-secret). Gunakan [pedoman header OWASP](https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html) dan [pedoman pencegahan CSRF](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html) saat meninjau konfigurasi lingkungan.
