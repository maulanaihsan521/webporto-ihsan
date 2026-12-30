"use client";

import Link from "next/link";
import { ArrowUpRight, Eye, Newspaper, Paperclip } from "lucide-react";
import { Catalog } from "@/components/catalog";
import { OptimizedImage } from "@/components/optimized-image";
import { formatDateShort } from "@/lib/utils";

export type BlogCategoryItem = {
  id: string;
  name: string;
  slug: string;
  color: string | null;
};

export type BlogTagItem = {
  id: string;
  name: string;
  slug: string;
};

export type BlogPostItem = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  // Teks pencarian PRASYARAT (server): stripHtml + lowercase.
  // Menggantikan pengiriman `content` HTML penuh (hingga 45 ribu karakter
  // per artikel) ke klien hanya demi filter search — pangkas payload RSC.
  searchText: string;
  coverImage: string | null;
  documentUrl: string | null;
  featured: boolean;
  // Field defensif (Task 17): server list kini HANYA mengirim post published,
  // sehingga nilai ini selalu true dan badge "Draf" tidak pernah muncul.
  published?: boolean;
  viewCount: number;
  readingTime: number;
  publishedAt: Date | string | null;
  createdAt: Date | string;
  author: { name: string | null; image: string | null } | null;
  category: BlogCategoryItem | null;
  tags: BlogTagItem[];
};

export function BlogExplorer({ posts, categories, tags }: {
  posts: BlogPostItem[]; categories: BlogCategoryItem[]; tags: BlogTagItem[];
}) {
  return (
    <Catalog items={posts} categories={categories} tags={tags} pageSize={6} name="artikel"
      className="stories" search="Cari judul, topik, atau isi tulisan"
      date={p => p.publishedAt ?? p.createdAt}
      indexText={p => [p.excerpt, p.author?.name, p.searchText]}>
      {(post, first, lead) => (
        <Link prefetch={false} key={post.id} href={`/blog/${post.slug}`} className={lead ? "story lead" : "story"}>
          <div className="story-cover">
            {post.coverImage
              ? <OptimizedImage src={post.coverImage} alt="" priority={first} sizes={lead ? "(max-width: 740px) 91vw, 510px" : "(max-width: 740px) 30vw, 296px"} className="object-cover" />
              : <Newspaper size={42} />}
          </div>
          <div className="story-body">
            <div className="card-meta">
              {post.featured && <strong className="text-primary">Pilihan</strong>}
              <span>{formatDateShort(post.publishedAt ?? post.createdAt)}</span>
              {post.readingTime > 0 && <span>{post.readingTime} menit baca</span>}
            </div>
            <h2>{post.title}</h2>
            {post.excerpt && <p className="story-excerpt">{post.excerpt}</p>}
            <div className="card-meta">
              {post.category && <span>{post.category.name}</span>}
              {post.documentUrl && <span className="inline-flex items-center gap-1"><Paperclip size={15} /> Lampiran</span>}
              <span className="inline-flex items-center gap-1"><Eye size={16} />{post.viewCount.toLocaleString("id-ID")}<span className="sr-only"> kali dibaca</span></span>
              <ArrowUpRight className="ml-auto text-primary" size={20} />
            </div>
          </div>
        </Link>
      )}
    </Catalog>
  );
}
