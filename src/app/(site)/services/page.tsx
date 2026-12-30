import Link from "next/link";
import { getBaseUrl } from "@/lib/server-site-config";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { SITE_URL } from "@/lib/site-config";
import { NextStep } from "@/components/profile-sections";
import { pageMetadata } from "@/lib/page-metadata";
import { safeJsonLd } from "@/lib/utils";
import { ArrowUpRight } from "lucide-react";
import { ServiceCard } from "@/components/service-card";

export const metadata = pageMetadata(
  "/services",
  "Layanan",
  "Pilih bantuan untuk websitemu, pemotretan, produksi video, atau pemasaran digital. Ceritakan kebutuhan dan rencana waktumu.",
);

function buildServicesUrl(origin: string): string {
  return `${origin}/services`;
}

export default async function ServicesPage() {
  const [services, settings] = await Promise.all([
    db.service.findMany({ orderBy: { order: "asc" } }),
    getSettings(),
  ]);
  const ownerName = settings.owner_name || "Maulana Ihsan Rohim";

  // JSON-LD ItemList + Service — structured data untuk rich result Google.
  // Halaman komersial utama: membantu Google memahami daftar layanan &
  // penyedianya (selaras dengan CreativeWork di portfolio, Article di market).
  const baseUrl = await getBaseUrl();
  const servicesUrl = buildServicesUrl(baseUrl);
  const servicesJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Layanan Profesional",
    itemListElement: services.map((service, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "Service",
        name: service.title,
        description: service.description || undefined,
        url: servicesUrl,
        serviceType: service.title,
        provider: {
          "@type": "Person",
          name: ownerName,
          url: SITE_URL,
        },
        areaServed: "Indonesia",
        inLanguage: "id-ID",
      },
    })),
  };

  return (
    <div className="section-pad profile-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(servicesJsonLd) }} />
      <div className="chapter-heading">
        <h1>Layanan <em>kreatif</em></h1>
        <p>Perlu foto produk, video acara, atau website untuk usahamu? Pilih layanan yang sesuai dan ceritakan rencanamu.</p>
      </div>
      <div className="service-grid">
        {services.map((service, i) => (
          <ServiceCard key={service.id} slug={service.slug} title={service.title} description={service.description}
            icon={service.icon} color={service.color} features={service.features} image={service.image} priority={i === 0} />
        ))}
        <Link href="/contact" prefetch={false} className="service-ask">
          <h2>Butuh kombinasi beberapa layanan?</h2>
          <p>Misalnya, foto produk untuk katalog sekaligus website pemesanan. Kita bisa mulai dari kebutuhan yang paling mendesak.</p>
          <span className="text-link">Bahas proyekmu <ArrowUpRight /></span>
        </Link>
      </div>
      <div className="service-process">
        <div>
          <h2>Cara aku bekerja</h2>
          <Link href="/faq" prefetch={false} className="text-link mt-3">Pertanyaan umum <ArrowUpRight /></Link>
        </div>
        <ol>
          {[
            ["Kenali kebutuhan", "Ceritakan tujuan, siapa yang ingin kamu jangkau, dan kapan hasilnya dibutuhkan."],
            ["Sepakati rencana", "Kita tentukan apa yang akan dibuat, jadwal, biaya, dan jumlah revisi."],
            ["Produksi dan tinjau", "Aku mulai mengerjakan proyek dan mengirimkan pratinjau supaya kamu bisa memberi masukan."],
            ["Serah terima", "Setelah revisi disepakati, kamu menerima hasil akhir sesuai format yang kita tentukan."],
          ].map(([title, copy], i) => (
            <li key={title}>
              <span aria-hidden="true">0{i + 1}</span>
              <div><h3>{title}</h3><p>{copy}</p></div>
            </li>
          ))}
        </ol>
      </div>
      <NextStep title="Sudah punya gambaran?" href="/contact" label="Minta penawaran" secondary={["/portfolio", "Lihat karya"]} />
    </div>
  );
}
