import {
  Award, Briefcase, Camera, Code2, FileText, GraduationCap, Home,
  Mail, MessageCircle, Newspaper, Quote, Scale, Search, ShieldCheck,
  TrendingUp, User, Wrench,
} from "lucide-react";

export function siteDirectory(marketEnabled: boolean) {
  return [
    {
      title: "Kenalan dulu",
      items: [
        { title: "Beranda", href: "/", icon: Home, description: "Perkenalan dan karya pilihan" },
        { title: "Tentang aku", href: "/about", icon: User, description: "Profil Maulana Ihsan Rohim" },
        { title: "Pengalaman", href: "/experience", icon: Briefcase, description: "Peran dan riwayat kerja" },
        { title: "Pendidikan", href: "/education", icon: GraduationCap, description: "Perjalanan belajar" },
        { title: "Keahlian", href: "/skills", icon: Code2, description: "Kemampuan dan alat yang kugunakan" },
        { title: "Sertifikat", href: "/certificates", icon: Award, description: "Pelatihan dan kredensial" },
      ],
    },
    {
      title: "Karya dan tulisan",
      items: [
        { title: "Portofolio", href: "/portfolio", icon: Briefcase, description: "Proyek website, foto, dan video" },
        { title: "Galeri", href: "/gallery", icon: Camera, description: "Koleksi fotografi dan videografi" },
        { title: "Blog", href: "/blog", icon: Newspaper, description: "Catatan dan artikel terbaru" },
        ...(marketEnabled ? [{ title: "Pasar finansial", href: "/financial-market", icon: TrendingUp, description: "Catatan dan grafik pasar" }] : []),
      ],
    },
    {
      title: "Kerja sama",
      items: [
        { title: "Layanan", href: "/services", icon: Wrench, description: "Jenis proyek yang bisa kubantu" },
        { title: "Testimoni", href: "/testimonials", icon: Quote, description: "Pengalaman klien" },
        { title: "Pertanyaan umum", href: "/faq", icon: MessageCircle, description: "FAQ seputar proses kerja" },
        { title: "Kontak", href: "/contact", icon: Mail, description: "Hubungi aku atau minta CV" },
      ],
    },
    {
      title: "Informasi situs",
      items: [
        { title: "Pencarian", href: "/search", icon: Search, description: "Cari di seluruh situs" },
        { title: "Kebijakan privasi", href: "/privacy-policy", icon: ShieldCheck, description: "Data pribadi dan preferensi analitik" },
        { title: "Syarat dan ketentuan", href: "/terms", icon: Scale, description: "Aturan penggunaan dan hak cipta" },
        { title: "Peta situs XML", href: "/sitemap.xml", icon: FileText, description: "Daftar URL untuk mesin pencari" },
      ],
    },
  ];
}
