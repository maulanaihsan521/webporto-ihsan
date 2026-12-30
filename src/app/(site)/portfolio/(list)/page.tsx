import { NextStep } from "@/components/profile-sections";
import { getBaseUrl } from "@/lib/server-site-config";
import { db } from "@/lib/db";
import { pageMetadata } from "@/lib/page-metadata";
import { safeJsonLd, stripHtml } from "@/lib/utils";
import { PortfolioExplorer,
  type PortfolioItem,
  type PortfolioCategoryItem } from "../portfolio-explorer";

export const metadata = pageMetadata(
  "/portfolio",
  "Karya pilihan",
  "Lihat proyek website, fotografi, video, dan pemasaran digital yang pernah kukerjakan. Jelajahi tiap proyek berdasarkan kategori.",
);

// URL halaman — SELALU domain produksi (Task 14); host request hanya dipakai
// saat dev lokal. Anti host-spoofing: host apa pun tak masuk URL publik.
// ISR FIX: getBaseUrl() prerender-safe (lihat about/page.tsx)
function buildPortfolioUrl(origin: string): string {
  return `${origin}/portfolio`;
}

export default async function PortfolioPage() {
  const [portfolios, categories] = await Promise.all([
    db.portfolio.findMany({
      where: { status: "PUBLISHED" },
      include: { category: true, images: { take: 1, orderBy: { order: "asc" } } },
      orderBy: { projectDate: "desc" },
      // PERF (Task 12): batasi jumlah baris utk list publik
      take: 100,
    }),
    db.category.findMany({
      where: { portfolios: { some: { status: "PUBLISHED" } } },
      orderBy: { name: "asc" },
    }),
  ]);

  // map to client-safe typed items
  const typedPortfolios: PortfolioItem[] = portfolios.map((p) => ({
    id: p.id,
    title: p.title,
    slug: p.slug,
    excerpt: p.excerpt,
    // PERF: deskripsi panjang dipangkas — cukup utk preview & search klien
    description: stripHtml(p.description).slice(0, 4000),
    thumbnail: p.thumbnail,
    banner: p.banner,
    role: p.role,
    client: p.client,
    featured: p.featured,
    viewCount: p.viewCount,
    projectDate: p.projectDate ?? p.createdAt,
    technologies: p.technologies,
    createdAt: p.createdAt,
    category: p.category
      ? {
          id: p.category.id,
          name: p.category.name,
          slug: p.category.slug,
          color: p.category.color,
        }
      : null,
    images: p.images.map((img) => ({
      id: img.id,
      url: img.url,
      caption: img.caption,
      order: img.order,
    })),
  }));

  const typedCategories: PortfolioCategoryItem[] = categories.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    color: c.color,
  }));

  // JSON-LD CollectionPage + ItemList CreativeWork — structured data
  // untuk daftar karya (selaras dengan detail yang sudah punya CreativeWork).
  const baseUrl = await getBaseUrl();
  const portfolioUrl = buildPortfolioUrl(baseUrl);
  const portfolioJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Portofolio Maulana Ihsan Rohim",
    url: portfolioUrl,
    inLanguage: "id-ID",
    mainEntity: {
      "@type": "ItemList",
      itemListElement: portfolios.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: `${portfolioUrl}/${p.slug}`,
        name: p.title,
      })),
    },
  };

  return (
    <div className="section-pad profile-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(portfolioJsonLd) }} />
      <div className="chapter-heading">
        <h1>Karya <em>pilihan</em></h1>
        <p>Website, potret, dan video yang pernah aku kerjakan. Buka setiap proyek untuk melihat peranku dan hasil akhirnya.</p>
      </div>
      <PortfolioExplorer portfolios={typedPortfolios} categories={typedCategories} />
      <NextStep title="Punya proyek serupa?" href="/contact" label="Hubungi aku" secondary={["/about", "Tentang aku"]} />
    </div>
  );
}
