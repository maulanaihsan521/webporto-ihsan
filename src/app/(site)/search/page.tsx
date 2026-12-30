import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";
import { db } from "@/lib/db";
import { getSettings, isMarketEnabled } from "@/lib/settings";
import { siteDirectory } from "@/lib/site-directory";
import { formatDate, stripHtml, truncate } from "@/lib/utils";

export const metadata = {
  title: { absolute: "Pencarian | Maulana Ihsan Rohim" },
  description: "Cari proyek, tulisan, sertifikat, foto, dan halaman di situs Maulana Ihsan Rohim.",
  robots: { index: false, follow: true },
  alternates: { canonical: "/search" },
};

type Group = {
  title: string;
  href: string;
  items: { title: string; href: string; description?: string | null; meta?: string | null }[];
};

async function getGroups(query: string): Promise<Group[]> {
  // Escape PostgreSQL pattern characters to make e.g. "50%" a literal search.
  const match = { contains: query.replace(/[\\%_]/g, "\\$&"), mode: "insensitive" as const };
  const take = query ? 10 : 3;
  const [projects, posts, certificates, photos, settings] = await Promise.all([
    db.portfolio.findMany({
      where: {
        status: "PUBLISHED",
        ...(query && { OR: [
          { title: match }, { excerpt: match }, { client: match }, { role: match },
          { technologies: match }, { category: { name: match } },
        ] }),
      },
      select: { title: true, excerpt: true, role: true, client: true, slug: true },
      orderBy: { projectDate: { sort: "desc", nulls: "last" } }, take,
    }),
    db.post.findMany({
      where: {
        published: true,
        ...(query && { OR: [
          { title: match }, { excerpt: match }, { content: match },
          { tags: { some: { name: match } } }, { category: { name: match } },
        ] }),
      },
      select: { title: true, excerpt: true, publishedAt: true, slug: true },
      orderBy: { publishedAt: "desc" }, take,
    }),
    query ? db.certificate.findMany({
      where: { OR: [{ title: match }, { issuer: match }, { credentialId: match }, { category: { name: match } }] },
      select: { title: true, slug: true, description: true, issuer: true },
      orderBy: { issueDate: "desc" }, take,
    }) : [],
    query ? db.gallery.findMany({
      where: { OR: [{ title: match }, { description: match }, { album: match }, { category: { name: match } }] },
      select: { id: true, title: true, album: true, description: true },
      orderBy: { createdAt: "desc" }, take,
    }) : [],
    getSettings(),
  ]);
  const pages = query ? siteDirectory(isMarketEnabled(settings)).flatMap(g => g.items).filter(
    item => [item.title, item.description].join(" ").toLowerCase().includes(query.toLowerCase())
  ).slice(0, take) : [];
  const groups: Group[] = [
    { title: query ? "Karya" : "Karya terbaru", href: "/portfolio", items: projects.map(p => ({
      title: p.title, href: `/portfolio/${p.slug}`, description: p.excerpt, meta: [p.client, p.role].filter(Boolean).join(" · "),
    })) },
    { title: query ? "Artikel" : "Tulisan terbaru", href: "/blog", items: posts.map(p => ({
      title: p.title, href: `/blog/${p.slug}`, description: p.excerpt, meta: p.publishedAt && formatDate(p.publishedAt),
    })) },
    { title: "Sertifikat", href: "/certificates", items: certificates.map(c => ({
      title: c.title, href: `/certificates/${c.slug}`, description: c.description, meta: c.issuer,
    })) },
    { title: "Galeri", href: "/gallery", items: photos.map(g => ({
      title: g.title, href: `/gallery#media-${encodeURIComponent(g.id)}`, description: g.description, meta: g.album,
    })) },
    { title: "Halaman", href: "/sitemap", items: pages },
  ];
  return groups.filter(group => group.items.length);
}

export default async function SearchPage({ searchParams }: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const { q } = await searchParams;
  const query = ((Array.isArray(q) ? q[0] : q) || "").trim().slice(0, 150);
  const groups = await getGroups(query);
  const count = groups.reduce((sum, g) => sum + g.items.length, 0);

  return (
    <div className="section-pad profile-page">
      <div className="chapter-heading">
        <h1>{query ? "Hasil" : "Mau cari"} <em>{query ? "pencarian" : "apa?"}</em></h1>
        <p>{query ? (count ? `Menampilkan ${count} hasil untuk “${query}”.` : `Belum ada hasil untuk “${query}”.`)
          : "Cari proyek, artikel, sertifikat, atau foto. Kamu juga bisa mengetik nama klien dan teknologi yang digunakan."}</p>
      </div>
      <form key={query} method="get" action="/search" role="search" className="site-search">
        <Search aria-hidden size={20} />
        <input type="search" aria-label="Cari di seluruh situs" placeholder="Coba foto atau website" name="q" maxLength={150} defaultValue={query} />
        <button className="contact-link min-h-11" type="submit">Cari</button>
      </form>
      {query && (
        <div className="flex items-center flex-wrap justify-between gap-2 mb-7 text-sm">
          <span className="text-muted-foreground">{count ? "Maksimal 10 hasil per jenis konten." : "Coba kata kunci yang lebih singkat atau buka peta situs."}</span>
          <Link prefetch={false} href="/search" className="text-link">Hapus pencarian</Link>
        </div>
      )}
      {count ? (
        <div className="directory-grid">
          {groups.map(group => (
            <section key={group.href}>
              <div className="flex items-center justify-between gap-3">
                <h2>{group.title}</h2>
                <Link prefetch={false} href={group.href} className="text-link text-sm" aria-label={`Lihat semua ${group.title.toLowerCase()}`}>Lihat semua <ArrowUpRight /></Link>
              </div>
              <ul>
                {group.items.map(item => (
                  <li key={item.href}>
                    <Link prefetch={false} className="directory-entry" href={item.href}>
                      <div>
                        <strong>{item.title}</strong>
                        {item.description && <p>{truncate(stripHtml(item.description), 115)}</p>}
                        {item.meta && <small>{item.meta}</small>}
                      </div>
                      <ArrowUpRight size={18} aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <div className="flex flex-wrap gap-5">
          <Link prefetch={false} href="/portfolio" className="text-link">Jelajahi karya <ArrowUpRight /></Link>
          <Link prefetch={false} href="/sitemap" className="text-link">Peta situs <ArrowUpRight /></Link>
        </div>
      )}
    </div>
  );
}
