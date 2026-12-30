import { NextStep } from "@/components/profile-sections";
import { db } from "@/lib/db";
import { getBaseUrl } from "@/lib/server-site-config";
import { pageMetadata } from "@/lib/page-metadata";
import { stripHtml, safeJsonLd } from "@/lib/utils";
import { BlogExplorer,
  type BlogPostItem,
  type BlogCategoryItem,
  type BlogTagItem } from "../blog-explorer";

export const metadata = pageMetadata(
  "/blog",
  "Blog",
  "Catatan Maulana Ihsan Rohim tentang pengembangan website, fotografi, video, dan pemasaran digital. Temukan tulisan berdasarkan topik.",
);

// DRAFT SELALU TERSEMBUNYI DARI PUBLIK (update Task 17, request user
// 2026-09-28: "yang di draft jangan ditampilkan ke publik"):
// Daftar blog HANYA memuat post published — di dev, preview sandbox, mapupun
// produksi. Draft tidak pernah masuk kartu list, payload RSC, ataupun
// JSON-LD structured data. Review draft lewat dashboard admin
// (Blog Posts → Edit → Preview).

export default async function BlogPage() {
  // 2026-09-19: artikel market kini = post blog (kategori "Financial Market",
  // hasil migrasi) — tidak ada lagi merge MarketArticle & tidak digated toggle
  // market: saat fitur market di-off dari admin, artikel market TETAP tampil
  // di blog (permintaan user: "market di-off, artikel tetap ada").
  const [posts, categories, tags] = await Promise.all([
    db.post.findMany({
      // Hanya post published — draft tidak pernah ikut ke list/RSC/JSON-LD
      // di environment mana pun (lihat catatan Task 17 di atas).
      where: { published: true },
      // PERF (Task 12): batasi jumlah + select kolom yang dipakai list saja.
      // FIX (Task 14): `include` + `select` bersamaan = PrismaClientValidationError
      // → halaman /blog kosong diam-diam (status 200 via streaming SSR).
      // Relasi (author/category/tags) sudah didefinisikan di `select`.
      orderBy: { publishedAt: "desc" },
      take: 50,
      select: {
        id: true, title: true, slug: true, excerpt: true, content: true,
        coverImage: true, documentUrl: true, featured: true, viewCount: true,
        published: true,
        readingTime: true, publishedAt: true, createdAt: true,
        author: { select: { name: true, image: true } },
        category: true, tags: true,
      },
    }),
    // SESUAIKAN FILTER (2026-09-20): pill kategori = kategori yang dipakai
    // post published — bukan semua type=BLOG. Menghapus pill hantu
    // (Digital Marketing, Social Media, Videography = 0 post published)
    // dan selalu sinkron dengan data.
    db.category.findMany({
      where: { posts: { some: { published: true } } },
      orderBy: { name: "asc" },
    }),
    db.tag.findMany({
      orderBy: { name: "asc" },
    }),
  ]);

  // Kategori "Financial Market" — kategori DB biasa (type BLOG), dipakai
  // artikel market hasil migrasi; tampil selalu (artikel market selalu ada).
  const typedCategories: BlogCategoryItem[] = categories.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    color: c.color,
  }));

  const typedPosts: BlogPostItem[] = posts.map((p) => ({
    id: p.id,
    title: p.title,
    slug: p.slug,
    excerpt: p.excerpt,
    // Teks pencarian prasyarat (bukan HTML mentah) — pangkas 6000 char agar
    // payload klien tetap terikat (search instan tetap bekerja utk isi utama)
    searchText: stripHtml(p.content).toLowerCase().slice(0, 6000),
    coverImage: p.coverImage || null,
    documentUrl: p.documentUrl || null,
    featured: p.featured,
    published: p.published,
    viewCount: p.viewCount,
    readingTime: p.readingTime,
    publishedAt: p.publishedAt ?? p.createdAt,
    createdAt: p.createdAt,
    author: p.author
      ? { name: p.author.name, image: p.author.image }
      : null,
    category: p.category
      ? {
          id: p.category.id,
          name: p.category.name,
          slug: p.category.slug,
          color: p.category.color,
        }
      : null,
    tags: p.tags.map((t) => ({ id: t.id, name: t.name, slug: t.slug })),
  }));

  const typedTags: BlogTagItem[] = tags.map((t) => ({
    id: t.id,
    name: t.name,
    slug: t.slug,
  }));

  // JSON-LD Blog + ItemList BlogPosting — structured data untuk daftar
  // artikel (selaras dengan detail yang sudah punya BlogPosting).
  // (Task 14) URL JSON-LD selalu domain produksi; dev lokal tetap host dev.
  const blogUrl = `${await getBaseUrl()}/blog`;
  const blogJsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "Blog Maulana Ihsan Rohim",
    url: blogUrl,
    inLanguage: "id-ID",
    blogPost: typedPosts.map((p) => ({
      "@type": "BlogPosting",
      headline: p.title,
      url: `${blogUrl}/${p.slug}`,
      datePublished: new Date(p.publishedAt ?? p.createdAt).toISOString(),
      ...(p.author ? { author: { "@type": "Person", name: p.author.name } } : {}),
      ...(p.excerpt ? { description: p.excerpt } : {}),
    })),
  };

  return (
    <div className="section-pad profile-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(blogJsonLd) }} />
      <div className="chapter-heading">
        <h1>Catatan <em>Ihsan</em></h1>
        <p>Di sini aku menulis tentang hal yang kupelajari di balik kamera, saat membuat website, dan ketika mengikuti pasar keuangan.</p>
      </div>
      <BlogExplorer posts={typedPosts} categories={typedCategories} tags={typedTags} />
      <NextStep title="Ada topik yang ingin kamu bahas?" href="/contact" label="Hubungi aku" secondary={["/about", "Tentang aku"]} />
    </div>
  );
}
