import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import type { Metadata } from "next";
import { ArrowRight, ArrowLeft, ArrowUpRight, PlayCircle, Github, ExternalLink, Figma, Youtube, Download } from "lucide-react";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { SITE_URL } from "@/lib/site-config";
import { getBaseUrl } from "@/lib/server-site-config";
import { shareTitle, ogImageFor, absoluteOgImage, OG_IMAGE_WIDTH, OG_IMAGE_HEIGHT } from "@/lib/og-image";
import { NextStep } from "@/components/profile-sections";
import { OptimizedImage } from "@/components/optimized-image";
import { ViewCounter } from "@/components/view-counter";
import { ShareButtons } from "@/components/share-buttons";
import { PdfViewer } from "@/components/pdf-viewer";
import { RelatedProjectsCarousel } from "@/components/related-projects-carousel";
import { GalleryLightbox } from "./gallery-lightbox";
import { DriveVideo } from "./drive-video";
import { formatDate, stripHtml, truncate, safeJsonLd } from "@/lib/utils";
import { sanitizeHtml, wrapResponsiveTables } from "@/lib/sanitize-html";

type Params = { params: Promise<{ slug: string }> };

// Satu fetch di-cache per request — dipakai bersama generateMetadata DAN
// halaman (sebelumnya portfolio yang sama di-query 2x → roundtrip ganda).
const getPortfolio = cache(async (slug: string) =>
  db.portfolio.findUnique({
    where: { slug },
    include: {
      category: true,
      images: { orderBy: { order: "asc" } },
    },
  }),
);

// URL kanonik/share — SELALU domain produksi (Task 14); host request hanya
// dipakai saat dev lokal. Anti host-spoofing: host apa pun tak masuk URL publik.
// ISR FIX: getBaseUrl() prerender-safe (lihat about/page.tsx)
function buildUrl(origin: string, slug: string): string {
  return `${origin}/portfolio/${slug}`;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const portfolio = await getPortfolio(slug);

  if (!portfolio || portfolio.status !== "PUBLISHED") {
    return {
      title: { absolute: "Portfolio Tidak Ditemukan — Maulana Ihsan Rohim" },
      // Paritas dgn blog/certificates: draft/404 jangan terindeks
      robots: { index: false, follow: false },
    };
  }

  // metaTitle dipakai apa adanya (absolute) — cegah duplikasi suffix brand
  // dari template root layout "%s | <site name>".
  const title = portfolio.metaTitle || `${portfolio.title} — Portfolio`;
  const description =
    portfolio.metaDescription ||
    portfolio.excerpt ||
    truncate(stripHtml(portfolio.description), 160);
  const ogImage = ogImageFor(portfolio.ogImage || portfolio.banner || portfolio.thumbnail);

  return {
    title: portfolio.metaTitle ? { absolute: portfolio.metaTitle } : title,
    description,
    openGraph: {
      type: "article",
      title: shareTitle(title),
      description,
      url: `/portfolio/${portfolio.slug}`,
      siteName: "Maulana Ihsan Rohim",
      images: [
        {
          url: ogImage,
          width: OG_IMAGE_WIDTH,
          height: OG_IMAGE_HEIGHT,
          alt: portfolio.title,
        },
      ],
      publishedTime: portfolio.createdAt.toISOString(),
      authors: ["Maulana Ihsan Rohim"],
    },
    twitter: {
      card: "summary_large_image",
      title: shareTitle(title),
      description,
      images: [ogImage],
    },
    alternates: { canonical: `/portfolio/${portfolio.slug}` },
  };
}

export default async function PortfolioDetailPage({ params }: Params) {
  const { slug } = await params;

  // Batch 1 (paralel): settings + portfolio.
  // Portfolio di-cache per request — dipakai bersama generateMetadata.
  // headers() dihapus dari batch (ISR: membuat halaman dynamic per request) —
  // getBaseUrl() yang kini prerender-safe dipakai langsung di bawah.
  const [settings, portfolio] = await Promise.all([
    getSettings(),
    getPortfolio(slug),
  ]);

  if (!portfolio || portfolio.status !== "PUBLISHED") {
    notFound();
  }

  // VIEW COUNT (ISR FIX): increment dipindah ke client-side <ViewCounter>
  // (POST /api/views) — RSC cached oleh ISR tidak mengeksekusi DB write.

  // Batch 2 (paralel): related + prev/next — bergantung pada data portfolio,
  // tapi saling tidak bergantung sehingga dijalankan sekaligus.
  const [related, prev, next] = await Promise.all([
    // related portfolios in same category (exclude current)
    portfolio.categoryId
      ? db.portfolio.findMany({
          where: {
            status: "PUBLISHED",
            categoryId: portfolio.categoryId,
            NOT: { id: portfolio.id },
          },
          take: 3,
          orderBy: { projectDate: "desc" },
          select: {
            id: true, title: true, slug: true, thumbnail: true, banner: true,
            images: { select: { url: true }, take: 1, orderBy: { order: "asc" } },
          },
        })
      : Promise.resolve([]),
    // prev / next navigation by createdAt
    db.portfolio.findFirst({
      where: { status: "PUBLISHED", createdAt: { lt: portfolio.createdAt } },
      orderBy: { createdAt: "desc" },
      select: { slug: true, title: true },
    }),
    db.portfolio.findFirst({
      where: { status: "PUBLISHED", createdAt: { gt: portfolio.createdAt } },
      orderBy: { createdAt: "asc" },
      select: { slug: true, title: true },
    }),
  ]);

  const shareUrl = buildUrl(await getBaseUrl(), portfolio.slug);

  const technologies = (portfolio.technologies ?? "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  const banner = portfolio.banner || portfolio.thumbnail || portfolio.images[0]?.url || null;
  const ownerName = settings.owner_name || "Maulana Ihsan Rohim";

  // Old CMS entries point to the generic gallery on the production domain.
  // Keep a custom demo URL intact when an editor replaces it.
  const galleryType = portfolio.slug === "fotografer-editor" ? "foto"
    : portfolio.slug === "videografer-editor" ? "video" : null;
  const useGallery = galleryType && (portfolio.demoUrl === SITE_URL + "/gallery" || portfolio.demoUrl === "/gallery");
  const isRobloxDemo = Boolean(portfolio.demoUrl && /^https:\/\/(?:www\.)?roblox\.com\/games\/\d+(?:\/|$|[?#])/i.test(portfolio.demoUrl));
  const isDirectVideo = Boolean(portfolio.videoUrl && /\.(mp4|webm)(?:$|[?#])/i.test(portfolio.videoUrl));
  // Only recognize canonical HTTPS Google Drive file links, never arbitrary iframe URLs.
  const driveFile = portfolio.videoUrl?.match(/^https:\/\/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)\/(?:view|preview)(?:[?#].*)?$/);
  const projectLinks = [
    { key: "demo", label: portfolio.slug === "fotografer-editor" || portfolio.slug === "videografer-editor" ? "Lihat koleksi" : isRobloxDemo ? "Main di Roblox" : "Buka demo", icon: ExternalLink, url: portfolio.demoUrl },
    { key: "github", label: "Kode sumber", icon: Github, url: portfolio.githubUrl },
    { key: "figma", label: "Figma", icon: Figma, url: portfolio.figmaUrl },
    { key: "youtube", label: "YouTube", icon: Youtube, url: portfolio.youtubeUrl },
    { key: "download", label: "Unduh", icon: Download, url: portfolio.downloadUrl },
  ].filter((l) => l.url && /^(https?:\/\/|\/(?!\/))/i.test(l.url));

  // JSON-LD CreativeWork — structured data untuk rich result Google.
  // Portfolio = karya kreatif/proyek; membantu Google memahami konteks
  // halaman (judul, deskripsi, gambar, teknologi, tautan eksternal).
  const portfolioJsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: portfolio.title,
    headline: portfolio.title,
    description: truncate(
      stripHtml(portfolio.excerpt || portfolio.description || "").replace(/\s+/g, " ").trim(),
      300,
    ),
    url: shareUrl,
    image: banner ? [absoluteOgImage(ogImageFor(banner), shareUrl)] : undefined,
    dateCreated: portfolio.createdAt.toISOString(),
    dateModified: portfolio.updatedAt.toISOString(),
    creator: {
      "@type": "Person",
      name: ownerName,
      url: SITE_URL,
    },
    keywords: technologies.length > 0 ? technologies.join(", ") : undefined,
    genre: portfolio.category?.name || undefined,
    ...(portfolio.demoUrl ? { sameAs: [portfolio.demoUrl] } : {}),
    inLanguage: "id-ID",
  };

  const [projectName, ...subtitle] = portfolio.title.split(" — ");
  const intro = stripHtml(portfolio.excerpt || "");
  const projectKind = portfolio.client === "Personal Project"
    ? "Proyek pribadi" : portfolio.client === "Capstone / Academic Project" ? "Proyek akademik" : null;
  const details = [
    projectKind ? ["Jenis proyek", projectKind] : ["Klien", portfolio.client],
    ["Peranku", portfolio.role],
    ["Tanggal proyek", portfolio.projectDate && formatDate(portfolio.projectDate)],
    ["Mulai", portfolio.startDate && formatDate(portfolio.startDate)],
    ["Selesai", portfolio.endDate && formatDate(portfolio.endDate)],
    ["Dilihat", portfolio.viewCount.toLocaleString("id-ID") + " kali"],
  ].filter(([, value]) => value);

  return (
    <article className="section-pad case-page">
      <ViewCounter slug={portfolio.slug} type="portfolio" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(portfolioJsonLd) }} />
      <Link prefetch={false} href="/portfolio" className="text-link text-sm"><ArrowLeft /> Semua karya</Link>
      <header className="case-intro">
        <div>
          {portfolio.category && <div className="intro-name">{portfolio.category.name}</div>}
          <h1>{projectName}{subtitle.length > 0 && <span>{subtitle.join(" — ")}</span>}</h1>
          {intro && <p>{intro}</p>}
          <div className="case-actions">
            {projectLinks.map(({ key, url, label, icon: Icon }) => {
              if (!url) return null;
              if (key === "demo" && useGallery) {
                return (
                  <Link key={key} className="project-action" href={"/gallery?jenis=" + galleryType} prefetch={false}>
                    Lihat koleksi {galleryType} <ArrowRight size={17} />
                  </Link>
                );
              }
              const content = <><Icon size={17} />{label}</>;
              return /\.pdf(?:$|[?#])/i.test(url)
                ? <PdfViewer key={key} url={url} title={portfolio.title}
                    trigger={<button type="button" className="project-action">{content}</button>} />
                : <a key={key} className="project-action" href={url} target="_blank" rel="noopener noreferrer">{content}</a>;
            })}
            {portfolio.images.length > 0 && (
              <a href="#galeri-proyek" className="project-action">Galeri proyek <span aria-hidden>↓</span></a>
            )}
          </div>
        </div>
        {banner && (
          <div className="project-hero">
            <OptimizedImage quality={90} src={banner} alt={`Pratinjau ${projectName}`} priority
              className="object-contain" sizes="(max-width: 850px) 91vw, (max-width: 1320px) 47vw, 620px" />
          </div>
        )}
      </header>

      <div className="case-body">
        <aside aria-label="Informasi proyek">
          <dl className="case-facts">
            {details.map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}
          </dl>
          {technologies.length > 0 && (
            <div className="mt-6">
              <h2 className="font-bold">Teknologi dan alat</h2>
              <ul className="tag-list">{technologies.map((t, i) => <li key={i}>{t}</li>)}</ul>
            </div>
          )}
          <Link prefetch={false} href="/about" className="mt-4 text-link text-sm">Profil {ownerName} <ArrowUpRight /></Link>
        </aside>
        <div className="min-w-0">
          {portfolio.description && (
            <section className="case-section">
              <h2>Tentang proyek</h2>
              <div className="prose-content" dangerouslySetInnerHTML={{
                __html: wrapResponsiveTables(sanitizeHtml(portfolio.description)),
              }} />
            </section>
          )}
          {portfolio.images.length > 0 && (
            <section className="case-section scroll-mt-28" id="galeri-proyek">
              <h2>Galeri proyek</h2>
              <GalleryLightbox images={portfolio.images.map(({ id, url, caption, order }) => ({ id, url, caption, order }))} />
            </section>
          )}
          {portfolio.videoUrl && /^(https?:\/\/|\/(?![\/\\]))/i.test(portfolio.videoUrl) && (
            <section className="case-section">
              <h2>Video proyek</h2>
              {driveFile ? (
                <DriveVideo fileId={driveFile[1]} title={portfolio.title} poster={banner} viewUrl={portfolio.videoUrl} />
              ) : isDirectVideo ? (
                <figure className="space-y-2">
                  <video controls playsInline preload="none" width={1280} height={720}
                    {...{ loading: "lazy" }}
                    poster={banner || undefined} src={portfolio.videoUrl}
                    className="w-full aspect-video rounded-2xl bg-black" aria-label={`Video proyek ${portfolio.title}`}>
                    {portfolio.slug === "tel-u-capstone-expo" && (
                      <track kind="captions" src="/captions/tel-u-capstone-expo.vtt" srcLang="id" label="Bahasa Indonesia" />
                    )}
                    Browser ini tidak mendukung pemutaran video.
                  </video>
                  <figcaption className="text-sm text-muted-foreground">
                    Trailer proyek. <a className="text-link" href={portfolio.videoUrl} target="_blank" rel="noopener noreferrer">Buka video di tab baru</a>
                  </figcaption>
                </figure>
              ) : (
                <a href={portfolio.videoUrl} target="_blank" rel="noopener noreferrer"
                  className="relative aspect-video grid place-items-center bg-muted overflow-hidden rounded-2xl" aria-label="Putar video proyek">
                  {portfolio.thumbnail && <OptimizedImage quality={90} src={portfolio.thumbnail} alt="" sizes="(max-width: 850px) 90vw, 760px" className="object-cover" />}
                  <PlayCircle className="relative size-14 bg-black/70 rounded-full text-white" />
                </a>
              )}
            </section>
          )}
          <div className="case-share">
            <strong>Bagikan proyek</strong>
            <ShareButtons url={shareUrl} title={portfolio.title} description={intro || undefined} />
          </div>
        </div>
      </div>

      {(next || prev) && (
        <nav aria-label="Jelajahi proyek" className="adjacent-links">
          {prev && <Link prefetch={false} href={`/portfolio/${prev.slug}`}><span><ArrowLeft size={16} /> Sebelumnya</span>{prev.title}</Link>}
          {next && <Link prefetch={false} className="ml-auto text-right" href={`/portfolio/${next.slug}`}><span>Berikutnya <ArrowRight size={16} /></span>{next.title}</Link>}
        </nav>
      )}
      {related.length > 0 && <RelatedProjectsCarousel projects={related} />}
      <NextStep title="Mau membuat proyek serupa?" href="/contact" label="Ceritakan idemu" secondary={["/services", "Lihat layanan"]} />
    </article>
  );
}
