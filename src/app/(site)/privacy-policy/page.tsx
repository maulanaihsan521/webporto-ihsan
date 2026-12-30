import Link from "next/link";
import { SiteDocument } from "@/components/site-document";
import { CookieSettingsButton } from "@/components/cookie-consent";
import { getSettings } from "@/lib/settings";
import { DEFAULT_OG_IMAGE_URL } from "@/lib/og-image";

export const metadata = {
  title: { absolute: "Kebijakan privasi | Maulana Ihsan Rohim" },
  description:
    "Kebijakan Privasi Maulana Ihsan Rohim — bagaimana data Anda dikumpulkan, digunakan, dan dilindungi saat mengunjungi situs ini.",
  alternates: { canonical: "/privacy-policy" },
  openGraph: {
    title: "Kebijakan privasi | Maulana Ihsan Rohim",
    description:
      "Kebijakan Privasi Maulana Ihsan Rohim — bagaimana data Anda dikumpulkan, digunakan, dan dilindungi saat mengunjungi situs ini.",
    type: "website",
    url: "/privacy-policy",
    siteName: "Maulana Ihsan Rohim",
    images: [
      {
        url: DEFAULT_OG_IMAGE_URL,
        width: 1200,
        height: 630,
        alt: "Kebijakan privasi | Maulana Ihsan Rohim",
      },
    ],
  },
};

const TOC = [
  { id: "pendahuluan", label: "Pendahuluan" },
  { id: "informasi", label: "Informasi yang Kami Kumpulkan" },
  { id: "penggunaan", label: "Bagaimana Kami Menggunakan Informasi" },
  { id: "cookies", label: "Penyimpanan dan cookie" },
  { id: "berbagi", label: "Berbagi Informasi dengan Pihak Ketiga" },
  { id: "keamanan", label: "Keamanan Data" },
  { id: "hak-anda", label: "Hak Anda" },
  { id: "perubahan", label: "Perubahan Kebijakan" },
  { id: "kontak", label: "Kontak" },
];

export default async function PrivacyPolicyPage() {
  const settings = await getSettings();
  const ownerName = settings.owner_name || "Maulana Ihsan Rohim";
  const ownerEmail = settings.owner_email;

  return (
    <SiteDocument title="Kebijakan" emphasis="privasi"
      updated={new Date("2026-12-30")} items={TOC}
      related={["/terms", "Syarat dan ketentuan"]}>
      <section id="pendahuluan" className="scroll-mt-24">
        <h2>1. Pendahuluan</h2>
        <p>
          Selamat datang di situs web {ownerName} (&ldquo;situs&rdquo;
          atau &ldquo;layanan&rdquo;). Privasi Anda sangat penting
          bagi kami. Kebijakan Privasi ini menjelaskan bagaimana kami
          mengumpulkan, menggunakan, melindungi, dan membagikan
          informasi pribadi Anda saat Anda mengunjungi situs ini
          atau menggunakan layanan yang kami sediakan.
        </p>
        <p>
          Dengan mengakses dan menggunakan situs ini, Anda setuju
          dengan praktik yang dijelaskan dalam Kebijakan Privasi
          ini. Jika Anda tidak setuju dengan kebijakan ini, mohon
          untuk tidak menggunakan situs ini. Kebijakan ini berlaku
          untuk seluruh pengunjung, pengguna, dan pihak lain yang
          mengakses layanan kami.
        </p>
        <p>
          {ownerName} beroperasi sebagai profesional independen di
          bidang Digital Marketing, Photography, Videography, dan
          Financial Market Analysis. Sebagai pengelola data pribadi,
          kami berkomitmen untuk mematuhi Undang-Undang Nomor 27
          Tahun 2022 tentang Pelindungan Data Pribadi serta
          peraturan terkait lainnya yang berlaku di Indonesia.
        </p>
      </section>

      {/* Informasi yang Kami Kumpulkan */}
      <section id="informasi" className="scroll-mt-24">
        <h2>2. Informasi yang Kami Kumpulkan</h2>
        <p>
          Kami mengumpulkan berbagai jenis informasi untuk
          memberikan dan meningkatkan layanan kami. Jenis data yang
          dikumpulkan meliputi:
        </p>
        <h3>2.1 Informasi yang Anda Berikan Secara Sukarela</h3>
        <p>
          Saat Anda mengisi formulir kontak, berlangganan newsletter,
          atau mengirimkan komentar pada artikel blog, kami dapat
          mengumpulkan:
        </p>
        <ul>
          <li>
            <strong>Nama lengkap</strong> — untuk identifikasi dan
            personalisasi komunikasi.
          </li>
          <li>
            <strong>Alamat email</strong> — untuk merespons pertanyaan,
            mengirim informasi, dan komunikasi terkait layanan.
          </li>
          <li>
            <strong>Nomor telepon</strong> — opsional, untuk
            komunikasi yang lebih cepat jika diperlukan.
          </li>
          <li>
            <strong>Subjek dan pesan</strong> — isi komunikasi yang
            Anda kirimkan melalui formulir kontak.
          </li>
        </ul>
        <h3>2.2 Statistik kunjungan</h3>
        <p>
          Jika Anda mengizinkan statistik, situs mencatat halaman yang dibuka, waktu, jenis perangkat,
          peramban, serta asal kunjungan jika tersedia. Pengenal acak membantu mengelompokkan
          kunjungan dalam satu sesi. Pencatatan halaman oleh fitur statistik ini tidak menyertakan
          kata kunci pencarian Anda.
        </p>
        <p>
          Permintaan ke server juga dapat memerlukan data teknis, termasuk alamat IP,
          untuk pengoperasian situs, pembatasan permintaan, dan pencegahan spam.
          Pengaturan statistik dapat diubah di bagian <a href="#cookies">penyimpanan dan cookie</a>.
        </p>
      </section>

      {/* Bagaimana Kami Menggunakan Informasi */}
      <section id="penggunaan" className="scroll-mt-24">
        <h2>3. Bagaimana Kami Menggunakan Informasi</h2>
        <p>
          Informasi yang kami kumpulkan digunakan untuk tujuan
          yang sah dan terbatas, antara lain:
        </p>
        <ul>
          <li>
            <strong>Meréspons pertanyaan dan permintaan Anda</strong> —
            membalas pesan yang dikirim melalui formulir kontak atau
            email.
          </li>
          <li>
            <strong>Memberikan dan meningkatkan layanan</strong> —
            memahami kebutuhan Anda untuk mengoptimalkan konten,
            fitur, dan pengalaman pengguna.
          </li>
          <li>
            <strong>Mengirim newsletter</strong> — jika Anda secara
            aktif berlangganan dan memberikan persetujuan, kami akan
            mengirimkan konten edukatif, pembaruan, dan informasi
            terkait layanan.
          </li>
          <li>
            <strong>Analisis dan penelitian</strong> — memahami
            tren kunjungan, perilaku pengguna, dan efektivitas
            konten untuk pengembangan situs.
          </li>
          <li>
            <strong>Keamanan dan pencegahan penyalahgunaan</strong> —
            melindungi situs, pengguna, dan data dari aktivitas
            berbahaya.
          </li>
          <li>
            <strong>Kepatuhan hukum</strong> — memenuhi kewajiban
            legal dan merespons permintaan resmi dari otoritas yang
            berwenang.
          </li>
        </ul>
        <p>
          Kami tidak akan menggunakan informasi pribadi Anda untuk
          tujuan lain tanpa terlebih dahulu meminta persetujuan
          Anda.
        </p>
      </section>

      {/* Cookies dan Teknologi Pelacakan */}
      <section id="cookies" className="scroll-mt-24">
        <h2>4. Penyimpanan dan cookie</h2>
        <p>
          Situs menyimpan pilihan tema dan persetujuan statistik di penyimpanan lokal peramban.
          Jika Anda mengizinkan statistik, pengenal sesi disimpan selama sesi tab berlangsung.
          Cookie untuk masuk ke studio digunakan oleh pengelola situs.
        </p>
        <p>
          Anda tetap bisa melihat karya dan mengirim pesan saat statistik dinonaktifkan.
          Anda dapat mengubah pilihan kapan saja lewat tombol di bawah atau di bagian bawah situs.
          Perubahan ini berlaku untuk pencatatan berikutnya.
        </p>
        <CookieSettingsButton />
      </section>

      {/* Berbagi Informasi dengan Pihak Ketiga */}
      <section id="berbagi" className="scroll-mt-24">
        <h2>5. Berbagi Informasi dengan Pihak Ketiga</h2>
        <p>
          Kami tidak menjual, memperdagangkan, atau menyewakan data
          pribadi Anda kepada pihak ketiga. Kami hanya membagikan
          informasi Anda dalam kondisi terbatas berikut:
        </p>
        <ul>
          <li>
            <strong>Penyedia layanan tepercaya</strong> — pihak
            ketiga yang membantu operasi situs (misalnya layanan
            email, hosting, analitik), yang terikat oleh kewajiban
            kerahasiaan.
          </li>
          <li>
            <strong>Kepatuhan hukum</strong> — jika diwajibkan oleh
            hukum, putusan pengadilan, atau permintaan resmi dari
            otoritas yang berwenang.
          </li>
          <li>
            <strong>Persetujuan Anda</strong> — ketika Anda secara
            eksplisit memberikan izin untuk berbagi informasi
            tertentu.
          </li>
          <li>
            <strong>Transisi bisnis</strong> — dalam hal merger,
            akuisisi, atau penjualan aset, informasi dapat
            ditransfer sebagai bagian dari transaksi tersebut.
          </li>
        </ul>
        <p>
          Setiap pihak ketiga yang menerima data Anda diwajibkan
          untuk memprosesnya sesuai dengan hukum yang berlaku dan
          kebijakan privasi mereka sendiri.
        </p>
      </section>

      {/* Keamanan Data */}
      <section id="keamanan" className="scroll-mt-24">
        <h2>6. Keamanan Data</h2>
        <p>
          Kami menerapkan langkah-langkah keamanan teknis dan
          organisasi yang wajar untuk melindungi data pribadi Anda
          dari akses tidak sah, pengungkapan, perubahan, atau
          penghancuran. Langkah-langkah ini meliputi:
        </p>
        <ul>
          <li>Enkripsi data saat transmisi melalui HTTPS/TLS</li>
          <li>Penyimpanan password dengan algoritma hashing yang aman</li>
          <li>Pembatasan akses internal berbasis peran (RBAC)</li>
          <li>Pemantauan aktivitas dan pencatatan log keamanan</li>
        </ul>
        <p>
          Meskipun demikian, tidak ada metode transmisi melalui
          internet atau penyimpanan elektronik yang 100% aman. Kami
          tidak dapat menjamin keamanan absolut, namun kami
          berkomitmen untuk terus meningkatkan praktik keamanan
          kami.
        </p>
        <p>
          Dalam hal terjadi pelanggaran data yang signifikan, kami
          akan memberitahukan Anda dan otoritas yang berwenang sesuai
          dengan kewajiban hukum yang berlaku.
        </p>
      </section>

      {/* Hak Anda */}
      <section id="hak-anda" className="scroll-mt-24">
        <h2>7. Hak Anda</h2>
        <p>
          Sesuai dengan peraturan pelindungan data pribadi yang
          berlaku, Anda memiliki sejumlah hak terkait data pribadi
          Anda. Hak-hak tersebut antara lain:
        </p>
        <ul>
          <li>
            <strong>Hak akses</strong> — meminta salinan data
            pribadi yang kami simpan tentang Anda.
          </li>
          <li>
            <strong>Hak koreksi</strong> — meminta perbaikan data
            yang tidak akurat atau tidak lengkap.
          </li>
          <li>
            <strong>Hak penghapusan</strong> — meminta penghapusan
            data pribadi Anda (&ldquo;right to be forgotten&rdquo;),
            kecuali jika kami diwajibkan menyimpannya oleh hukum.
          </li>
          <li>
            <strong>Hak pembatasan pemrosesan</strong> — meminta
            kami membatasi pemrosesan data dalam kondisi tertentu.
          </li>
          <li>
            <strong>Hak portabilitas data</strong> — menerima
            salinan data Anda dalam format yang terstruktur dan
            dapat dibaca mesin.
          </li>
          <li>
            <strong>Hak menarik persetujuan</strong> — menarik
            consent yang sebelumnya Anda berikan kapan saja (misalnya
            untuk newsletter atau cookies non-esensial).
          </li>
          <li>
            <strong>Hak keberatan</strong> — menolak pemrosesan
            data Anda untuk tujuan pemasaran atau tertentu.
          </li>
        </ul>
        <p>
          Untuk menggunakan hak-hak ini, silakan hubungi kami
          melalui informasi kontak di bagian akhir kebijakan ini.
          Kami akan merespons permintaan Anda dalam waktu maksimal
          30 hari kerja.
        </p>
      </section>

      {/* Perubahan Kebijakan */}
      <section id="perubahan" className="scroll-mt-24">
        <h2>8. Perubahan Kebijakan</h2>
        <p>
          Kami dapat memperbarui Kebijakan Privasi ini dari waktu ke
          waktu untuk mencerminkan perubahan praktik bisnis, hukum,
          atau operasional. Setiap perubahan akan dipublikasikan di
          halaman ini dengan tanggal &ldquo;Terakhir diperbarui&rdquo;
          yang diperbarui sesuai.
        </p>
        <p>
          Kami menganjurkan Anda untuk meninjau kebijakan ini secara
          berkala. Untuk perubahan material yang memengaruhi hak
          Anda, kami akan memberikan pemberitahuan yang lebih
          menonjol — misalnya melalui banner di situs atau email
          notifikasi (jika Anda telah berlangganan).
        </p>
        <p>
          Penggunaan situs secara berkelanjutan setelah perubahan
          dipublikasikan dianggap sebagai persetujuan Anda terhadap
          kebijakan yang diperbarui.
        </p>
      </section>

      {/* Kontak */}
      <section id="kontak" className="scroll-mt-24">
        <h2>9. Kontak</h2>
        <p>
          Jika Anda memiliki pertanyaan, kekhawatiran, atau
          permintaan terkait Kebijakan Privasi ini atau pemrosesan
          data pribadi Anda, jangan ragu untuk menghubungi kami:
        </p>
        <div className="my-6 rounded-xl border border-border bg-muted/40 p-5">
          <p className="!mb-1 font-semibold">{ownerName}</p>
          {ownerEmail && (
            <p className="text-sm"><a href={`mailto:${ownerEmail}`} className="font-medium">{ownerEmail}</a></p>
          )}
          <p className="!mb-0 text-sm text-muted-foreground">
            Gunakan{" "}
            <Link prefetch={false} href="/contact" className="font-medium">
              formulir kontak
            </Link>{" "}
            yang tersedia di situs ini.
          </p>
        </div>
        <p>
          Kami berkomitmen untuk menanggapi pertanyaan Anda dalam
          waktu 1×24 jam pada hari kerja.
        </p>
      </section>
    </SiteDocument>
  );
}
