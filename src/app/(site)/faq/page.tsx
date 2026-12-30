import { getBaseUrl } from "@/lib/server-site-config";
import { db } from "@/lib/db";
import { NextStep } from "@/components/profile-sections";
import { stripHtml, safeJsonLd } from "@/lib/utils";
import { FaqExplorer, type FaqItem } from "./faq-explorer";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata(
  "/faq",
  "Pertanyaan umum",
  "Temukan jawaban tentang layanan dan cara bekerja sama denganku sebelum memulai proyekmu.",
);

// URL halaman — SELALU domain produksi (Task 14); host request hanya dipakai
// saat dev lokal. Anti host-spoofing: host apa pun tak masuk URL publik.
// ISR FIX: getBaseUrl() prerender-safe (lihat about/page.tsx)
function buildFaqUrl(origin: string): string {
  return `${origin}/faq`;
}

export default async function FaqPage() {
  const faqs = await db.faq.findMany({
    where: { published: true },
    orderBy: { order: "asc" },
  });

  const items: FaqItem[] = faqs.map((f) => ({
    id: f.id,
    question: f.question,
    answer: f.answer,
    category: f.category,
  }));

  // JSON-LD FAQPage — peluang rich result (accordion) di hasil pencarian
  // Google. Jawaban dibersihkan dari tag HTML agar plain text.
  const baseUrl = await getBaseUrl();
  const faqUrl = buildFaqUrl(baseUrl);
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    url: faqUrl,
    inLanguage: "id-ID",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: stripHtml(f.answer),
      },
    })),
  };

  return (
    <div className="section-pad profile-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(faqJsonLd) }} />
      <div className="chapter-heading">
        <h1>Pertanyaan <em>umum</em></h1>
        <p>Temukan jawaban tentang layanan, proses kerja, dan pembayaran sebelum kita mulai.</p>
      </div>
      {items.length > 0 ? <FaqExplorer items={items} /> : <p>Belum ada pertanyaan yang dipublikasikan.</p>}
      <NextStep title="Masih ada pertanyaan?" href="/contact" label="Tanya langsung" secondary={["/services", "Lihat layanan"]} />
    </div>
  );
}
