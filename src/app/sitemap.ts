import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { getSettings, isMarketEnabled } from "@/lib/settings";
import { canonicalUrl } from "@/lib/canonical";
import { SITE_URL } from "@/lib/site-config";

/**
 * SITEMAP — Next.js App Router standard convention (src/app/sitemap.ts).
 * Otomatis di-serve di /sitemap.xml dengan Content-Type application/xml.
 *
 * MIGRASI (2026-09-20, Google Search Console "Couldn't fetch" fix):
 * Sebelumnya sitemap di-serve oleh route handler force-dynamic
 * (src/app/sitemap.xml/route.ts) yang query DB di SETIAP request.
 * Hasil di produksi: 1.5–5.3 detik per fetch (pooler Supabase
 * connection_limit=1 + 4 query paralel). Google Search Console
 * gagal fetch ("Tidak dapat mengambil peta situs", 0 pages found).
 *
 * Sekarang: ISR — sitemap di-generate sekali lalu di-serve dari cache
 * (milidetik), regenerasi tiap 1 jam supaya post/portfolio/certificate
 * baru tetap masuk otomatis. Ini juga cara resmi yang direkomendasikan
 * Next.js (bukan file statis public/sitemap.xml yang cepat basi).
 */
export const revalidate = 3600;

type Entry = { slug: string; updatedAt: Date };

function mostRecent(entries: Entry[]) {
  return entries.reduce<Date | undefined>((latest, item) =>
    !latest || item.updatedAt > latest ? item.updatedAt : latest, undefined);
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = SITE_URL;

  // Toggle market off → halaman fitur /financial-market tidak di-submit
  // (404 untuk publik). Artikel market kini = post blog (kategori Financial
  // Market, hasil migrasi) → URL-nya otomatis masuk sitemap via `posts`
  // (/blog/[slug]) dan TETAP di-submit walau fitur market off (artikel hidup).
  let marketEnabled = false;
  let posts: (Entry & { canonical: string | null })[] = [];
  let portfolios: Entry[] = [];
  let certificates: Entry[] = [];
  let gallery: { updatedAt: Date } | null = null;

  // Resilien saat build/regenerasi: kalau DB unreachable (mis. maintenance
  // Supabase saat deploy), sitemap tetap ter-serve dengan halaman statis —
  // build Vercel tidak gagal, Google tidak kehilangan sitemap.
  try {
    marketEnabled = isMarketEnabled(await getSettings());
    [posts, portfolios, certificates, gallery] = await Promise.all([
      db.post.findMany({
        where: { published: true },
        select: { slug: true, updatedAt: true, canonical: true },
      }),
      db.portfolio.findMany({
        where: { status: "PUBLISHED" },
        select: { slug: true, updatedAt: true },
      }),
      db.certificate.findMany({ select: { slug: true, updatedAt: true } }),
      db.gallery.findFirst({ orderBy: { updatedAt: "desc" }, select: { updatedAt: true } }),
    ]);
  } catch {
    console.error("[sitemap] Tidak dapat mengambil konten. Hanya halaman tetap yang tersedia.");
  }

  // Only publish a date when the associated collection has a known update.
  const lastModified: Record<string, Date | undefined> = {
    blog: mostRecent(posts),
    portfolio: mostRecent(portfolios),
    certificates: mostRecent(certificates),
    gallery: gallery?.updatedAt,
  };

  // Primary navigation pages (candidates for Google sitelinks).
  // Ordered by importance — homepage first, then the most-visited nav targets
  // (About, Portfolio, Services, Contact are the typical 4 sitelinks Google picks).
  // CATATAN: /search & /sitemap TIDAK dimasukkan — keduanya noindex
  // (Google Search Console akan error "Submitted URL marked 'noindex'"
  // jika URL noindex di-submit lewat sitemap).
  const staticPages: {
    path: string;
    changefreq: MetadataRoute.Sitemap[number]["changeFrequency"];
    priority: number;
  }[] = [
    { path: "", changefreq: "daily", priority: 1.0 },
    { path: "about", changefreq: "monthly", priority: 0.9 },
    { path: "portfolio", changefreq: "weekly", priority: 0.9 },
    { path: "services", changefreq: "monthly", priority: 0.9 },
    { path: "contact", changefreq: "monthly", priority: 0.9 },
    { path: "skills", changefreq: "monthly", priority: 0.8 },
    ...(marketEnabled
      ? [{ path: "financial-market", changefreq: "weekly" as const, priority: 0.8 }]
      : []),
    { path: "blog", changefreq: "weekly", priority: 0.8 },
    { path: "gallery", changefreq: "weekly", priority: 0.7 },
    { path: "certificates", changefreq: "monthly", priority: 0.7 },
    { path: "experience", changefreq: "monthly", priority: 0.7 },
    { path: "education", changefreq: "monthly", priority: 0.7 },
    { path: "testimonials", changefreq: "monthly", priority: 0.7 },
    { path: "faq", changefreq: "monthly", priority: 0.6 },
    { path: "privacy-policy", changefreq: "yearly", priority: 0.3 },
    { path: "terms", changefreq: "yearly", priority: 0.3 },
  ];

  return [
    ...staticPages.map((p) => ({
      url: `${baseUrl}/${p.path}`,
      lastModified: lastModified[p.path],
      changeFrequency: p.changefreq,
      priority: p.priority,
    })),
    ...posts.filter(p => {
      const url = baseUrl + "/blog/" + encodeURIComponent(p.slug);
      return canonicalUrl(p.canonical, url) === url;
    }).map((p) => ({
      url: `${baseUrl}/blog/${encodeURIComponent(p.slug)}`,
      lastModified: p.updatedAt.toISOString(),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...portfolios.map((p) => ({
      url: `${baseUrl}/portfolio/${encodeURIComponent(p.slug)}`,
      lastModified: p.updatedAt.toISOString(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...certificates.map((c) => ({
      url: `${baseUrl}/certificates/${encodeURIComponent(c.slug)}`,
      lastModified: c.updatedAt.toISOString(),
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  ];
}
