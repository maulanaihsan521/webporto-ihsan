import { NextStep } from "@/components/profile-sections";
import { db } from "@/lib/db";
import { getBaseUrl } from "@/lib/server-site-config";
import { pageMetadata } from "@/lib/page-metadata";
import { safeJsonLd } from "@/lib/utils";
import { GalleryView,
  type GalleryItem,
  type GalleryCategoryItem } from "./gallery-view";

export const metadata = pageMetadata(
  "/gallery",
  "Galeri foto dan video",
  "Jelajahi foto dan video karya Maulana Ihsan Rohim. Pilih kategori dan buka setiap karya untuk melihat detailnya.",
);

export default async function GalleryPage() {
  const [galleries, categories] = await Promise.all([
    db.gallery.findMany({
      include: { category: true },
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
      // PERF (Task 12): batasi jumlah baris utk galeri publik
      take: 300,
    }),
    // SESUAIKAN FILTER (2026-09-20): pill kategori = kategori yang benar-benar
    // dipakai item gallery — bukan semua type=GALLERY. Menghapus pill hantu
    // (Design, Travel = 0 item) dan selalu sinkron dengan data.
    db.category.findMany({ where: { galleries: { some: {} } } }),
  ]);

  // Reserve the right amount of space before any image downloads.
  const urls = galleries.map(g => g.type === "VIDEO" ? g.thumbnail : g.url)
    .filter((url): url is string => !!url);
  const dimensions = urls.length ? await db.media.findMany({
    where: { url: { in: urls } },
    select: { url: true, width: true, height: true },
  }) : [];
  const ratios = new Map(dimensions.flatMap(({ url, width, height }) =>
    width && width > 0 && height && height > 0 ? [[url, width / height] as const] : [],
  ));

  const typedGalleries: GalleryItem[] = galleries.map((g) => ({
    id: g.id,
    title: g.title,
    slug: g.slug,
    description: g.description,
    url: g.url,
    ratio: g.type === "VIDEO" ? ratios.get(g.thumbnail ?? "") ?? 16 / 9 : ratios.get(g.url) ?? 1,
    type: g.type,
    thumbnail: g.thumbnail,
    album: g.album,
    featured: g.featured,
    category: g.category
      ? {
          id: g.category.id,
          name: g.category.name,
          slug: g.category.slug,
          color: g.category.color,
        }
      : null,
  }));

  const typedCategories: GalleryCategoryItem[] = categories.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    color: c.color,
  }));

  // JSON-LD CollectionPage + ItemList ImageObject — structured data
  // untuk galeri media visual.
  // (Task 14) URL JSON-LD selalu domain produksi; dev lokal tetap host dev.
  const galleryUrl = `${await getBaseUrl()}/gallery`;
  const galleryJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Galeri Karya Visual Maulana Ihsan Rohim",
    url: galleryUrl,
    inLanguage: "id-ID",
    mainEntity: {
      "@type": "ItemList",
      itemListElement: galleries.map((g, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: g.title,
        ...(g.url ? { url: g.url } : {}),
      })),
    },
  };

  return (
    <div className="section-pad profile-page">
      {/* Structured data: CollectionPage + ItemList (rich result Google) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(galleryJsonLd) }}
      />

      <div className="chapter-heading">
        <h1>Galeri <em>visual</em></h1>
        <p>Potret, perayaan, dan momen di balik layar. Buka foto atau video untuk melihatnya lebih dekat.</p>
      </div>
      {typedGalleries.length > 0
        ? <GalleryView galleries={typedGalleries} categories={typedCategories} />
        : <p>Belum ada media di galeri.</p>}
      <NextStep title="Ada momen yang ingin diabadikan?" href="/contact?layanan=Foto%20dan%20video#pesan"
        label="Ceritakan rencanamu" secondary={["/services", "Lihat layanan"]} />
    </div>
  );
}
