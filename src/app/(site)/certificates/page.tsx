import { NextStep, ProfileNav } from "@/components/profile-sections";
import { db } from "@/lib/db";
import { getBaseUrl } from "@/lib/server-site-config";
import { pageMetadata } from "@/lib/page-metadata";
import { safeJsonLd } from "@/lib/utils";
import { CertFilter } from "./cert-filter";
import type { CertificateItem, CertificateCategoryItem } from "./certificate-card";

export const metadata = pageMetadata(
  "/certificates",
  "Sertifikat dan pelatihan",
  "Lihat pelatihan dan sertifikat Maulana Ihsan Rohim beserta penerbit, tanggal, dan informasi verifikasi yang tersedia.",
);

export default async function CertificatesPage() {
  const [certificates, categories] = await Promise.all([
    db.certificate.findMany({
      include: { category: true },
      orderBy: { issueDate: "desc" },
      // PERF (Task 12): batasi jumlah baris utk list publik
      take: 200,
    }),
    db.category.findMany({ where: { certificates: { some: {} } } }),
  ]);

  const typedCertificates: CertificateItem[] = certificates.map((c) => ({
    id: c.id,
    title: c.title,
    slug: c.slug,
    description: c.description,
    issuer: c.issuer,
    issueDate: c.issueDate,
    expiryDate: c.expiryDate,
    credentialId: c.credentialId,
    credentialUrl: c.credentialUrl,
    fileUrl: c.fileUrl,
    imageUrl: c.imageUrl,
    featured: c.featured,
    category: c.category
      ? {
          id: c.category.id,
          name: c.category.name,
          slug: c.category.slug,
          color: c.category.color,
        }
      : null,
  }));

  const typedCategories: CertificateCategoryItem[] = categories.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    color: c.color,
  }));

  // JSON-LD CollectionPage + ItemList — structured data untuk daftar
  // sertifikat (selaras dengan detail yang sudah punya
  // EducationalOccupationalCredential).
  // (Task 14) URL JSON-LD selalu domain produksi; dev lokal tetap host dev.
  const certsUrl = `${await getBaseUrl()}/certificates`;
  const certsJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Sertifikat & Kredensial Maulana Ihsan Rohim",
    url: certsUrl,
    inLanguage: "id-ID",
    mainEntity: {
      "@type": "ItemList",
      itemListElement: certificates.map((c, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: `${certsUrl}/${c.slug}`,
        name: c.title,
      })),
    },
  };

  return (
    <div className="section-pad profile-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(certsJsonLd) }} />
      <ProfileNav active="/certificates" />
      <div className="chapter-heading">
        <h1>Sertifikat <em>dan pelatihan</em></h1>
        <p>Catatan belajarku dari berbagai kelas. Buka sertifikat untuk melihat detail dan tautan verifikasi dari penerbit jika tersedia.</p>
      </div>
      <CertFilter certificates={typedCertificates} categories={typedCategories} />
      <NextStep title="Dari belajar ke praktik" href="/experience" label="Lihat pengalaman" secondary={["/contact", "Hubungi aku"]} />
    </div>
  );
}
