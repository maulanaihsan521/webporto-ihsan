import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import type { Metadata } from "next";
import { ArrowLeft, ArrowUpRight, Download, FileText } from "lucide-react";
import { db } from "@/lib/db";

import { getBaseUrl } from "@/lib/server-site-config";
import { shareTitle, ogImageFor, OG_IMAGE_WIDTH, OG_IMAGE_HEIGHT } from "@/lib/og-image";
import { OptimizedImage } from "@/components/optimized-image";
import { NextStep } from "@/components/profile-sections";
import { getSettings } from "@/lib/settings";
import { CertificateCard } from "../certificate-card";
import { ShareButtons } from "@/components/share-buttons";
import { formatDate, stripHtml, isSafeHttpUrl, startOfJakartaDay, truncate, safeJsonLd } from "@/lib/utils";

type Params = { params: Promise<{ slug: string }> };

// Satu fetch di-cache per request — dipakai bersama generateMetadata DAN
// halaman (sebelumnya sertifikat yang sama di-query 2x → roundtrip ganda).
const getCertificate = cache(async (slug: string) =>
  db.certificate.findUnique({
    where: { slug },
    include: { category: true },
  }),
);

// URL kanonik/share — SELALU domain produksi (Task 14); host request hanya
// dipakai saat dev lokal. Anti host-spoofing: host apa pun tak masuk URL publik.
// ISR FIX: getBaseUrl() prerender-safe (lihat about/page.tsx)
function buildUrl(origin: string, slug: string): string {
  return `${origin}/certificates/${slug}`;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const certificate = await getCertificate(slug);

  if (!certificate) {
    return {
      title: { absolute: "Sertifikat Tidak Ditemukan — Maulana Ihsan Rohim" },
      // noindex: URL sertifikat terhapus pernah terindeks — bantu Google drop.
      robots: { index: false, follow: false },
    };
  }

  const title = `${certificate.title} — Sertifikat`;
  const description =
    (certificate.description && truncate(stripHtml(certificate.description), 170)) ||
    `Sertifikat ${certificate.title} dari ${certificate.issuer}, diterbitkan ${formatDate(
      certificate.issueDate,
    )}.`;
  // og:image: foto sertifikat (proxy terkompresi utk WhatsApp) → default situs
  const custom = (await getSettings())["seo_card/certificates/" + certificate.id];
  const ogImage = ogImageFor(custom || certificate.imageUrl);

  return {
    title,
    description,
    alternates: {
      canonical: `/certificates/${certificate.slug}`,
    },
    openGraph: {
      title: shareTitle(title),
      description,
      type: "article",
      url: `/certificates/${certificate.slug}`,
      siteName: "Maulana Ihsan Rohim",
      images: [
        {
          url: ogImage,
          width: OG_IMAGE_WIDTH,
          height: OG_IMAGE_HEIGHT,
          alt: certificate.title,
        },
      ],
      publishedTime: new Date(certificate.issueDate).toISOString(),
    },
    twitter: {
      card: "summary_large_image",
      title: shareTitle(title),
      description,
      images: [ogImage],
    },
  };
}

export default async function CertificateDetailPage({ params }: Params) {
  const { slug } = await params;
  const certificate = await getCertificate(slug);

  if (!certificate) notFound();

  // Semua query paralel dalam 1 batch: related kategori sama + kandidat
  // backfill terbaru (sebelumnya berurutan → roundtrip ganda). headers()
  // dihapus dari batch — getBaseUrl() yang kini prerender-safe dipakai
  // langsung di bawah (ISR: headers() membuat halaman dynamic per request).
  const [related, latestOthers] = await Promise.all([
    certificate.categoryId != null
      ? db.certificate.findMany({
          where: {
            categoryId: certificate.categoryId,
            id: { not: certificate.id },
          },
          include: { category: true },
          orderBy: { issueDate: "desc" },
          take: 3,
        })
      : Promise.resolve([]),
    db.certificate.findMany({
      where: { id: { not: certificate.id } },
      include: { category: true },
      orderBy: { issueDate: "desc" },
      take: 3,
    }),
  ]);

  // Related final: kategori sama dulu, kekurangan diisi terbaru lain
  // (digabung lokal — tanpa query tambahan).
  const seenIds = new Set(related.map((r) => r.id));
  const relatedList = [
    ...related,
    ...latestOthers.filter((r) => !seenIds.has(r.id)),
  ].slice(0, 3);

  const shareUrl = buildUrl(await getBaseUrl(), certificate.slug);

  const isExpired = certificate.expiryDate && certificate.expiryDate.getTime() < startOfJakartaDay().getTime();

  const file = certificate.fileUrl && (isSafeHttpUrl(certificate.fileUrl) || /^\/(?![\/\\])/.test(certificate.fileUrl))
    ? certificate.fileUrl : null;
  const credentialUrl = isSafeHttpUrl(certificate.credentialUrl) ? certificate.credentialUrl : null;
  const isPdf = file && /\.pdf(?:[?#]|$)/i.test(file);
  const preview = isSafeHttpUrl(certificate.imageUrl) || /^\/(?![\/\\])/.test(certificate.imageUrl || "")
    ? certificate.imageUrl : isPdf ? null : file;
  const description = stripHtml(certificate.description || "").trim();
  const certificateJsonLd = {
    "@context": "https://schema.org",
    "@type": "EducationalOccupationalCredential",
    name: certificate.title,
    description: certificate.description
      ? truncate(stripHtml(certificate.description), 300)
      : `Sertifikat ${certificate.title} dari ${certificate.issuer}.`,
    url: credentialUrl || shareUrl,
    image: certificate.imageUrl ? [certificate.imageUrl] : undefined,
    credentialCategory: certificate.category?.name || undefined,
    recognizedBy: {
      "@type": "Organization",
      name: certificate.issuer,
    },
    validFrom: new Date(certificate.issueDate).toISOString(),
    ...(certificate.expiryDate
      ? { validUntil: new Date(certificate.expiryDate).toISOString() }
      : {}),
    ...(certificate.credentialId
      ? {
          identifier: {
            "@type": "PropertyValue",
            name: "Credential ID",
            value: certificate.credentialId,
          },
        }
      : {}),
    inLanguage: "id-ID",
  };

  return (
    <article className="section-pad case-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(certificateJsonLd) }} />
      <Link prefetch={false} href="/certificates" className="text-link text-sm"><ArrowLeft /> Semua sertifikat</Link>
      <header className="case-intro">
        <div>
          <div className="intro-name">
            {certificate.category?.name || "Sertifikat"}{certificate.featured && " · Pilihan"}
          </div>
          <h1>{certificate.title}</h1>
          <p className="font-medium">{certificate.issuer}</p>
          <dl className="case-facts mt-5 sm:grid-cols-2">
            <div><dt>Diterbitkan</dt><dd>{formatDate(certificate.issueDate)}</dd></div>
            {certificate.expiryDate && (
              <div>
                <dt>{isExpired ? "Telah berakhir" : "Berlaku hingga"}</dt>
                <dd>{formatDate(certificate.expiryDate)}</dd>
              </div>
            )}
            {certificate.credentialId && (
              <div className="col-span-full"><dt>ID kredensial</dt><dd className="select-all">{certificate.credentialId}</dd></div>
            )}
          </dl>
          <div className="case-actions">
            {credentialUrl && (
              <a className="project-action" href={credentialUrl} target="_blank" rel="noopener noreferrer">
                Cek di situs penerbit <ArrowUpRight size={18} />
              </a>
            )}
            {file && (
              <a className="project-action" href={file} target="_blank" rel="noopener noreferrer" download>
                <Download size={18} /> Unduh {isPdf ? "PDF" : "sertifikat"}
              </a>
            )}
          </div>
        </div>
        {preview ? (
          <a href={preview} className="project-hero document-preview" target="_blank" rel="noopener noreferrer">
            <OptimizedImage alt={`Sertifikat ${certificate.title}`} quality={90} src={preview} priority className="object-contain p-3"
              sizes="(max-width: 850px) 91vw, (max-width: 1320px) 47vw, 620px" />
            <span>Perbesar <ArrowUpRight size={16} /></span>
          </a>
        ) : file && isPdf ? (
          <a className="project-hero grid place-content-center justify-items-center gap-3 font-semibold"
            href={file} target="_blank" rel="noopener noreferrer">
            <FileText size={54} /> Lihat dokumen PDF
          </a>
        ) : null}
      </header>
      <section className="case-section border-t pt-7">
        {description && (
          <>
            <h2>Tentang sertifikat</h2>
            <p className="max-w-prose leading-relaxed whitespace-pre-line">{description}</p>
          </>
        )}
        <div className="case-share" style={{ marginTop: description ? 28 : 0 }}>
          <h2 className="font-bold">Bagikan sertifikat</h2>
          <ShareButtons url={shareUrl} title={certificate.title} description={certificateJsonLd.description} />
        </div>
      </section>
      {relatedList.length > 0 && (
        <section className="related-section">
          <h2>Sertifikat lainnya</h2>
          <div className="credential-grid mt-5">
            {relatedList.map(r => <CertificateCard key={r.id} certificate={r} related />)}
          </div>
        </section>
      )}
      <NextStep title="Dari belajar ke praktik" label="Lihat pengalaman" href="/experience" secondary={["/skills", "Keahlian"]} />
    </article>
  );
}
