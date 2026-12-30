import Link from "next/link";
import { ArrowUpRight, Award } from "lucide-react";
import { OptimizedImage } from "@/components/optimized-image";
import { formatDate, isSafeHttpUrl } from "@/lib/utils";

export type CertificateCategoryItem = {
  id: string;
  name: string;
  slug: string;
  color: string | null;
};

export type CertificateItem = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  issuer: string;
  issueDate: Date | string;
  expiryDate: Date | string | null;
  credentialId: string | null;
  credentialUrl: string | null;
  fileUrl: string | null;
  imageUrl: string | null;
  featured: boolean;
  category: CertificateCategoryItem | null;
};

export function CertificateCard({ certificate: c, priority = false, related = false }: {
  certificate: CertificateItem;
  priority?: boolean;
  related?: boolean;
}) {
  const Heading = related ? "h3" : "h2";
  return (
    <Link prefetch={false} href={`/certificates/${c.slug}`} className="credential">
      <div className="credential-cover">
        {c.imageUrl ? (
          <OptimizedImage src={c.imageUrl} alt="" quality={82} priority={priority}
            sizes="(max-width: 639px) 87vw, (max-width: 1023px) 42vw, 370px" className="object-contain p-3" />
        ) : <Award size={58} />}
      </div>
      <div className="credential-body">
        <div className="card-meta">
          <span>{formatDate(c.issueDate, { month: "short", year: "numeric" })}</span>
          {c.featured && <strong className="text-primary">Pilihan</strong>}
          <ArrowUpRight size={20} className="ml-auto" aria-hidden />
        </div>
        <Heading>{c.title}</Heading>
        <p>{c.issuer}</p>
        {c.expiryDate && <p className="text-sm">Berakhir {formatDate(c.expiryDate)}</p>}
        {isSafeHttpUrl(c.credentialUrl) && (
          <span className="block mt-3 text-sm font-semibold text-primary">Tautan penerbit tersedia</span>
        )}
      </div>
    </Link>
  );
}
