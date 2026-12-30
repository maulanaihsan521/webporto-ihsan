"use client";

import Link from "next/link";
import { ArrowUpRight, Briefcase, Eye } from "lucide-react";
import { Catalog } from "@/components/catalog";
import { OptimizedImage } from "@/components/optimized-image";
import { formatDate } from "@/lib/utils";

export type PortfolioImageItem = {
  id: string;
  url: string;
  caption: string | null;
  order: number;
};

export type PortfolioCategoryItem = {
  id: string;
  name: string;
  slug: string;
  color: string | null;
};

export type PortfolioItem = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  description: string;
  thumbnail: string | null;
  banner: string | null;
  role: string | null;
  client: string | null;
  featured: boolean;
  viewCount: number;
  projectDate: Date | string | null;
  technologies: string | null;
  createdAt: Date | string;
  category: PortfolioCategoryItem | null;
  images: PortfolioImageItem[];
};

export function PortfolioExplorer({ portfolios, categories }: {
  portfolios: PortfolioItem[];
  categories: PortfolioCategoryItem[];
}) {
  return (
    <Catalog items={portfolios} categories={categories} pageSize={8} className="work-grid"
      name="proyek" search="Cari proyek, klien, atau teknologi"
      date={p => p.projectDate ?? p.createdAt}
      indexText={p => [p.role, p.client, p.technologies, p.excerpt, p.description]}>
      {(p, first) => {
        const thumb = p.thumbnail || p.banner || p.images[0]?.url;
        return (
          <Link key={p.id} href={`/portfolio/${p.slug}`} prefetch={false} className="work-card group">
            <div className="work-cover">
              {thumb
                ? <OptimizedImage quality={85} src={thumb} alt="" priority={first} sizes="(max-width: 639px) 91vw, (max-width: 1320px) 44vw, 588px" className="object-cover transition-transform group-hover:scale-[1.035] duration-500" />
                : <Briefcase size={42} />}
              {p.featured && <span className="cover-label">Pilihan</span>}
            </div>
            <div className="card-meta">
              <span>{p.category?.name || "Proyek"}</span>
              {p.projectDate && <span>{formatDate(p.projectDate, { year: "numeric", month: "short" })}</span>}
              <span className="inline-flex items-center gap-1 ml-auto"><Eye size={16} />{p.viewCount.toLocaleString("id-ID")}<span className="sr-only"> kali dilihat</span></span>
            </div>
            <h2>{p.title}<ArrowUpRight className="shrink-0" /></h2>
            {p.excerpt ? <p className="line-clamp-3 leading-relaxed">{p.excerpt}</p>
              : p.role && p.role !== p.title && <p>{p.role}</p>}
          </Link>
        );
      }}
    </Catalog>
  );
}
