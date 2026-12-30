import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import type { Metadata } from "next";
import { ArrowRight, ArrowLeft, ArrowUpRight, ExternalLink } from "lucide-react";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { SITE_URL, SITE_CONFIG } from "@/lib/site-config";
import { getBaseUrl } from "@/lib/server-site-config";
import { shareTitle, ogImageFor, absoluteOgImage, OG_IMAGE_WIDTH, OG_IMAGE_HEIGHT } from "@/lib/og-image";
import { NextStep } from "@/components/profile-sections";
import { ViewCounter } from "@/components/view-counter";
import { ReadingProgress } from "@/components/reading-progress";
import { TableOfContents } from "@/components/table-of-contents";
import { ShareButtons } from "@/components/share-buttons";
import { PdfViewer } from "@/components/pdf-viewer";
import { PdfLinkExtractor } from "@/components/pdf-link-extractor";
import { OptimizedImage } from "@/components/optimized-image";
import { formatDate,
  formatDateShort,
  stripHtml,
  truncate,
  getInitials,
  isSafeHttpUrl,
  safeJsonLd } from "@/lib/utils";
import { CommentsSection,
  type CommentItem,
  type CommentReplyItem } from "./comments-section";
import { sanitizeHtml, wrapResponsiveTables } from "@/lib/sanitize-html";

// DRAFT SELALU TERSEMBUNYI DARI PUBLIK (update Task 17, request user
// 2026-09-28: "yang di draft jangan ditampilkan ke publik"):
// Halaman detail blog TIDAK PERNAH merender draft — di dev, preview sandbox,
// mapupun produksi. URL draft selalu 404 + noindex. Review draft dilakukan
// lewat dashboard admin (Blog Posts → Edit → tombol Preview), lalu publish
// dari sana saat sudah siap.

type Params = { params: Promise<{ slug: string }> };

// Satu fetch di-cache per request — dipakai bersama oleh generateMetadata
// DAN halaman. Tanpa cache(), artikel yang sama di-query 2x (duplikat
// roundtrip DB lintas-region: Vercel → Supabase Singapura).
const getPost = cache(async (slug: string) =>
  db.post.findUnique({
    where: { slug },
    include: {
      author: { select: { name: true, image: true, bio: true } },
      category: true,
      tags: true,
    },
  }),
);

// URL kanonik artikel — SELALU domain produksi (Task 14); host request hanya
// dipakai saat dev lokal. Anti host-spoofing: host apa pun tak masuk URL publik.
// ISR FIX: getBaseUrl() prerender-safe (build time → domain produksi,
// runtime dev → localhost). Tak lagi panggil headers() langsung.
function buildUrl(origin: string, slug: string): string {
  return `${origin}/blog/${slug}`;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);

  if (!post || !post.published) {
    return {
      title: { absolute: "Artikel Tidak Ditemukan — Maulana Ihsan Rohim" },
      // noindex: beberapa URL draft pernah terindeks (via domain lama vercel.app)
      // — bantu Google drop cepat dengan robots meta eksplisit.
      robots: { index: false, follow: false },
    };
  }

  // metaTitle dari author dipakai APA ADANYA (absolute) — hindari duplikasi
  // suffix brand karena root layout menerapkan template "%s | <site name>"
  // (mis. metaTitle "... — Maulana Ihsan Rohim" + template → nama muncul 2x).
  const fallbackTitle = `${post.title} — Blog`;
  const title = post.metaTitle || fallbackTitle;
  // Deskripsi satu baris rapi (excerpt bisa mengandung newline → meta tag
  // terpecah multi-baris di HTML, jelek di snippet share).
  const description = (
    post.metaDescription || post.excerpt || truncate(stripHtml(post.content), 160)
  )
    .replace(/\s+/g, " ")
    .trim();
  // og:image: ogImage/cover (proxy terkompresi utk WhatsApp) → default situs.
  // RELATIVE path → di-resolve metadataBase (domain runtime, bukan domain lama
  // dari env build-time yang menjawab redirect 308).
  const ogImage = ogImageFor(post.ogImage || post.coverImage);
  const canonical = post.canonical ?? `/blog/${post.slug}`;

  return {
    title: post.metaTitle ? { absolute: post.metaTitle } : title,
    description,
    alternates: { canonical },
    keywords: post.metaKeywords
      ? post.metaKeywords.split(",").map((k) => k.trim()).filter(Boolean)
      : undefined,
    openGraph: {
      title: shareTitle(title),
      description,
      type: "article",
      url: canonical,
      siteName: SITE_CONFIG.name,
      images: [
        {
          url: ogImage,
          width: OG_IMAGE_WIDTH,
          height: OG_IMAGE_HEIGHT,
          alt: title,
        },
      ],
      publishedTime: post.publishedAt
        ? new Date(post.publishedAt).toISOString()
        : new Date(post.createdAt).toISOString(),
      authors: post.author?.name ? [post.author.name] : undefined,
      tags: undefined,
    },
    twitter: {
      // Kartu besar selalu tersedia — ogImage kini selalu terisi (default/proxy)
      card: "summary_large_image",
      title: shareTitle(title),
      description,
      images: [ogImage],
    },
  };
}

export default async function BlogDetailPage({ params }: Params) {
  const { slug } = await params;
  const post = await getPost(slug);

  if (!post || !post.published) notFound();

  // VIEW COUNT (ISR FIX): increment dipindah ke client-side <ViewCounter>
  // (POST /api/views). RSC tidak boleh menulis DB saat ISR — halaman cached
  // tidak akan mengeksekusi kode ini, sehingga hitungan bakal macet.

  // Paralelkan SEMUA query dalam 1 batch — termasuk kandidat backfill
  // related dan settings (sebelumnya 2 query tambahan berurutan setelahnya).
  const postDate = post.publishedAt ?? post.createdAt;
  const [rawComments, relatedRaw, latestOthers, prev, next, settings] =
    await Promise.all([
      // Komentar approved beserta balasan approved-nya (1 level)
      db.comment.findMany({
        where: { postId: post.id, approved: true, parentId: null },
        include: {
          replies: {
            where: { approved: true },
            orderBy: { createdAt: "asc" },
          },
        },
        orderBy: { createdAt: "asc" },
      }),
      // Related posts — kategori sama, kecuali artikel ini, ambil 3
      post.categoryId != null
        ? db.post.findMany({
            where: {
              published: true,
              categoryId: post.categoryId,
              NOT: { id: post.id },
            },
            select: { id: true, title: true, slug: true, publishedAt: true, createdAt: true, coverImage: true },
            orderBy: { publishedAt: "desc" },
            take: 3,
          })
        : Promise.resolve([]),
      // Kandidat backfill: artikel terbaru lain (diambil paralel — menggantikan
      // query lanjutan kondisional yang tadinya berurutan)
      db.post.findMany({
        where: {
          published: true,
          NOT: { id: post.id },
        },
        select: { id: true, title: true, slug: true, publishedAt: true, createdAt: true, coverImage: true },
        orderBy: { publishedAt: "desc" },
        take: 3,
      }),
      // Prev / next post by publishedAt (or createdAt fallback)
      db.post.findFirst({
        where: {
          published: true,
          NOT: { id: post.id },
          OR: [
            { publishedAt: { lt: postDate } },
            { publishedAt: null, createdAt: { lt: post.createdAt } },
          ],
        },
        orderBy: { publishedAt: "desc" },
        select: { slug: true, title: true },
      }),
      db.post.findFirst({
        where: {
          published: true,
          NOT: { id: post.id },
          OR: [
            { publishedAt: { gt: postDate } },
            { publishedAt: null, createdAt: { gt: post.createdAt } },
          ],
        },
        orderBy: { publishedAt: "asc" },
        select: { slug: true, title: true },
      }),
      // Settings (owner photo) — ikut batch, punya TTL cache sendiri
      getSettings(),
    ]);

  // Map to client-safe shapes (strip email)
  const comments: CommentItem[] = rawComments.map((c) => ({
    id: c.id,
    name: c.name,
    content: c.content,
    parentId: c.parentId,
    postId: c.postId,
    createdAt: c.createdAt.toISOString(),
    replies: (c.replies ?? []).map(
      (r): CommentReplyItem => ({
        id: r.id,
        name: r.name,
        content: r.content,
        parentId: r.parentId,
        postId: r.postId,
        createdAt: r.createdAt.toISOString(),
      }),
    ),
  }));

  // Related final: kategori sama dulu, kekurangan diisi artikel terbaru lain
  // (digabung lokal — tanpa query tambahan).
  const seenIds = new Set(relatedRaw.map((r) => r.id));
  const relatedList = [
    ...relatedRaw,
    ...latestOthers.filter((r) => !seenIds.has(r.id)),
  ].slice(0, 3);

  // Canonical URL for share buttons (getBaseUrl prerender-safe)
  const canonicalUrl = buildUrl(await getBaseUrl(), post.slug);

  // Reading time (fallback if not precomputed)
  const readMins =
    post.readingTime > 0
      ? post.readingTime
      : Math.max(
          1,
          Math.ceil(stripHtml(post.content).split(/\s+/).length / 200),
        );

  const coverImage = post.coverImage || post.ogImage || null;
  const authorName = post.author?.name ?? "Anonim";
  // Foto penulis: User.image → fallback owner_photo dari settings
  // (situs personal satu penulis; owner_photo dikelola di admin).
  const ownerPhoto = settings.owner_photo?.trim() || null;
  const authorImage = post.author?.image?.trim() || ownerPhoto;
  const authorBio = post.author?.bio ?? null;

  // JSON-LD BlogPosting — structured data untuk rich result Google
  // (author, tanggal terbit/modifikasi, gambar, canonical).
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: truncate(post.title, 110),
    description: truncate(
      (post.metaDescription || post.excerpt || stripHtml(post.content))
        .replace(/\s+/g, " ")
        .trim(),
      300,
    ),
    // Absolut via canonicalUrl (JSON-LD tidak di-resolve metadataBase).
    // Pakai proxy terkompresi juga supaya konsisten dengan og:image.
    image: [absoluteOgImage(ogImageFor(coverImage), canonicalUrl)],
    datePublished: (post.publishedAt ?? post.createdAt).toISOString(),
    dateModified: post.updatedAt.toISOString(),
    author: {
      "@type": "Person",
      name: authorName,
      url: SITE_URL,
    },
    publisher: {
      "@type": "Person",
      name: authorName,
      url: SITE_URL,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl,
    },
    keywords: post.metaKeywords || undefined,
    inLanguage: "id-ID",
    wordCount: stripHtml(post.content)
      .split(/\s+/)
      .filter(Boolean).length,
  };

  // Link dokumen asli (Google Drive / PDF) — tombol "Lihat Dokumen".
  // Validasi scheme http/https (defense-in-depth vs javascript:/data: XSS).
  const documentUrl =
    isSafeHttpUrl(post.documentUrl?.trim() || null)
      ? (post.documentUrl as string).trim()
      : null;
  const isDocPdf =
    !!documentUrl &&
    documentUrl.toLowerCase().split("#")[0].split("?")[0].endsWith(".pdf");

  const toc: { level: number; id: string; text: string }[] = [];
  const articleBody = wrapResponsiveTables(sanitizeHtml(post.content))
    .replace(/<(\/?)h1\b/gi, "<$1h2")
    .replace(/<img\b/gi, '<img loading="lazy" decoding="async"')
    .replace(/<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi, (match, level, attrs, value) => {
      const text = stripHtml(value).replaceAll("&amp;", "&").replaceAll("&quot;", '"');
      if (!text) return match;
      const id = "heading-" + toc.length;
      toc.push({ level: Number(level), id, text });
      return `<h${level}${attrs} id="${id}">${value}</h${level}>`;
    });

  return (
    <article className="section-pad reading-page">
      <ViewCounter slug={post.slug} type="post" />
      <ReadingProgress />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(articleJsonLd) }} />
      <Link prefetch={false} href="/blog" className="text-link text-sm"><ArrowLeft /> Semua artikel</Link>
      <header className="reading-intro">
        {post.category && <Link prefetch={false} className="text-link" href={`/blog?category=${encodeURIComponent(post.category.id)}`}>{post.category.name} <ArrowUpRight /></Link>}
        <h1>{post.title}</h1>
        <div className="card-meta">
          <a href="#penulis" className="inline-flex gap-2 items-center font-semibold text-foreground">
            <AuthorAvatar name={authorName} image={authorImage} size={34} />{authorName}
          </a>
          <time dateTime={(post.publishedAt ?? post.createdAt).toISOString()}>{formatDate(post.publishedAt ?? post.createdAt)}</time>
          <span>{readMins} menit baca</span>
          <span>{post.viewCount.toLocaleString("id-ID")} kali dibaca</span>
        </div>
        {post.excerpt && <p>{stripHtml(post.excerpt)}</p>}
      </header>
      {coverImage && (
        <div className="reading-cover">
          <OptimizedImage quality={85} src={coverImage} alt={post.title} sizes="(max-width: 960px) 91vw, 880px" priority className="object-contain" />
        </div>
      )}

      <div className="reading-layout">
        <aside>
          <TableOfContents items={toc} />
          <div className="reading-share">
            <ShareButtons url={canonicalUrl} title={post.title} variant="compact" />
          </div>
        </aside>
        <div className="min-w-0">
          <div className="prose-content" dangerouslySetInnerHTML={{ __html: articleBody }} />
          <PdfLinkExtractor content={post.content} title={post.title} />
          {documentUrl && (
            <div className="mt-6">
              {isDocPdf
                ? <PdfViewer url={documentUrl} title={post.title} trigger={<button type="button" className="project-action">Baca dokumen PDF <ExternalLink size={16} /></button>} />
                : <a href={documentUrl} target="_blank" rel="noopener noreferrer" className="project-action">Buka dokumen asli <ExternalLink size={16} /></a>}
            </div>
          )}
          {post.tags.length > 0 && (
            <div className="topic-chips">
              {post.tags.map(t => <Link prefetch={false} key={t.id} href={`/blog?tag=${encodeURIComponent(t.id)}`}>#{t.name}</Link>)}
            </div>
          )}
          <section id="penulis" className="author-line">
            <AuthorAvatar name={authorName} image={authorImage} size={58} />
            <div>
              <h2 className="font-bold text-lg">Ditulis oleh {authorName}</h2>
              {authorBio && <p className="mt-2 text-muted-foreground leading-relaxed">{stripHtml(authorBio)}</p>}
              <div className="flex flex-wrap gap-x-5 text-sm">
                <Link prefetch={false} href="/about" className="text-link">Profil <ArrowUpRight /></Link>
                <Link prefetch={false} href="/contact" className="text-link">Hubungi aku <ArrowUpRight /></Link>
              </div>
            </div>
          </section>
          <div className="case-share">
            <strong>Bagikan artikel</strong>
            <ShareButtons url={canonicalUrl} title={post.title} variant="compact" />
          </div>
          <CommentsSection postId={post.id} initialComments={comments} />
        </div>
      </div>

      {(prev || next) && (
        <nav aria-label="Jelajahi tulisan" className="adjacent-links">
          {prev && <Link prefetch={false} href={`/blog/${prev.slug}`}><span><ArrowLeft size={16} /> Sebelumnya</span>{prev.title}</Link>}
          {next && <Link prefetch={false} href={`/blog/${next.slug}`} className="ml-auto text-right"><span>Berikutnya <ArrowRight size={16} /></span>{next.title}</Link>}
        </nav>
      )}
      {relatedList.length > 0 && (
        <section className="related-section">
          <h2>Artikel terkait</h2>
          {relatedList.map(item => (
            <Link prefetch={false} href={`/blog/${item.slug}`} key={item.id} className="journal-link">
              {item.coverImage && <div className="journal-thumb">
                <OptimizedImage src={item.coverImage} alt="" sizes="156px" className="object-cover" quality={82} />
              </div>}
              <div>
                <p className="mb-2 text-sm text-muted-foreground">{formatDateShort(item.publishedAt ?? item.createdAt)}</p>
                <h3>{item.title}</h3>
              </div>
              <ArrowUpRight className="ml-auto shrink-0" />
            </Link>
          ))}
        </section>
      )}
      <NextStep title="Ingin baca yang lain?" href="/blog" label="Jelajahi blog" secondary={["/contact", "Sampaikan ide"]} />
    </article>
  );
}

function AuthorAvatar({ name, image, size }: { name: string; image: string | null; size: number }) {
  return (
    <span className="relative rounded-full bg-accent text-primary font-bold overflow-hidden shrink-0 grid place-items-center"
      style={{ width: size, height: size, fontSize: size * .36 }}>
      {image ? <OptimizedImage src={image} sizes={size + "px"} className="object-cover" alt="" /> : getInitials(name)}
    </span>
  );
}
