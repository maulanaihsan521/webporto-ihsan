export const sharePages: Record<string, { title: string; description: string }> = {
  "/about": {
    "title": "Tentang Ihsan",
    "description": "Kenali Maulana Ihsan Rohim, kreator digital di bidang website, fotografi, video, dan strategi konten."
  },
  "/blog": {
    "title": "Blog",
    "description": "Catatan Maulana Ihsan Rohim tentang pengembangan website, fotografi, video, dan pemasaran digital. Temukan tulisan berdasarkan topik."
  },
  "/certificates": {
    "title": "Sertifikat dan pelatihan",
    "description": "Lihat pelatihan dan sertifikat Maulana Ihsan Rohim beserta penerbit, tanggal, dan informasi verifikasi yang tersedia."
  },
  "/contact": {
    "title": "Kontak",
    "description": "Ceritakan ide atau kebutuhan proyekmu, diskusikan rencana kerja sama, atau minta CV Maulana Ihsan Rohim."
  },
  "/education": {
    "title": "Pendidikan",
    "description": "Perjalanan pendidikan Maulana Ihsan Rohim, dari bidang yang dipelajari hingga pengalaman selama studi."
  },
  "/experience": {
    "title": "Pengalaman kerja",
    "description": "Lihat peran, tanggung jawab, dan pengalaman kerja Maulana Ihsan Rohim di bidang kreatif dan digital."
  },
  "/faq": {
    "title": "Pertanyaan umum",
    "description": "Temukan jawaban tentang layanan dan cara bekerja sama denganku sebelum memulai proyekmu."
  },
  "/financial-market": {
    "title": "Catatan pasar",
    "description": "Grafik, kalender ekonomi, dan catatan Maulana Ihsan Rohim saat mempelajari pasar keuangan."
  },
  "/gallery": {
    "title": "Galeri foto dan video",
    "description": "Jelajahi foto dan video karya Maulana Ihsan Rohim. Pilih kategori dan buka setiap karya untuk melihat detailnya."
  },
  "/portfolio": {
    "title": "Karya pilihan",
    "description": "Lihat proyek website, fotografi, video, dan pemasaran digital yang pernah kukerjakan. Jelajahi tiap proyek berdasarkan kategori."
  },
  "/privacy-policy": {
    "title": "Kebijakan privasi",
    "description": "Kebijakan Privasi Maulana Ihsan Rohim — bagaimana data Anda dikumpulkan, digunakan, dan dilindungi saat mengunjungi situs ini."
  },
  "/search": {
    "title": "Pencarian",
    "description": "Cari proyek, tulisan, sertifikat, foto, dan halaman di situs Maulana Ihsan Rohim."
  },
  "/services": {
    "title": "Layanan",
    "description": "Pilih bantuan untuk websitemu, pemotretan, produksi video, atau pemasaran digital. Ceritakan kebutuhan dan rencana waktumu."
  },
  "/sitemap": {
    "title": "Peta situs",
    "description": "Jelajahi profil, portofolio, tulisan, dan layanan Maulana Ihsan Rohim."
  },
  "/skills": {
    "title": "Keahlian dan alat",
    "description": "Kenali keahlian dan alat yang kugunakan untuk membangun website, mengolah foto dan video, serta menjalankan pemasaran digital."
  },
  "/terms": {
    "title": "Syarat dan ketentuan",
    "description": "Syarat dan Ketentuan penggunaan layanan Maulana Ihsan Rohim — aturan, hak, kewajiban, dan batasan tanggung jawab."
  },
  "/testimonials": {
    "title": "Testimoni",
    "description": "Baca pengalaman orang yang pernah bekerja sama denganku dan pendapat mereka tentang proses serta hasilnya."
  }
};

export function shareArtwork(path: string) {
  return path === "/about" ? "/uploads/share/about-formal.jpg" : "/uploads/share" + path + ".jpg";
}
