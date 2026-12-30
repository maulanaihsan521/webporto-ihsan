import { db } from "@/lib/db";
import { getSettings, isMarketEnabled } from "@/lib/settings";

const articleFields = {
  id: true, slug: true, title: true, coverImage: true, createdAt: true, publishedAt: true, readingTime: true,
  category: { select: { name: true } },
} as const;

export async function getHomeData() {
  const settings = await getSettings();
  const market = isMarketEnabled(settings);

  const [featuredPortfolios, latestPosts, latestCerts, latestGalleries, services, testimonial, featuredMarketArticles] = await Promise.all([
    db.portfolio.findMany({
      where: { status: "PUBLISHED", featured: true },
      take: 4,
      orderBy: { createdAt: "desc" },
      select: { id: true, title: true, thumbnail: true, slug: true, category: { select: { id: true, name: true } } },
    }),
    // When the market dashboard is hidden, its published posts remain ordinary blog posts.
    db.post.findMany({
      where: {
        published: true,
        ...(market ? { OR: [{ category: null }, { category: { slug: { not: "financial-market" } } }] } : {}),
      },
      take: 3,
      orderBy: { publishedAt: "desc" },
      select: articleFields,
    }),
    db.certificate.findMany({
      take: 3,
      orderBy: { issueDate: "desc" },
      select: { id: true, title: true, issuer: true, slug: true, issueDate: true },
    }),
    db.gallery.findMany({
      where: { featured: true },
      take: 6,
      orderBy: { createdAt: "desc" },
      select: { id: true, thumbnail: true, url: true, title: true, type: true },
    }),
    db.service.findMany({
      select: { id: true, title: true, slug: true },
      orderBy: { order: "asc" },
    }),
    db.testimonial.findFirst({
      where: { featured: true },
      orderBy: { order: "asc" },
      select: { content: true, name: true, position: true, company: true },
    }),
    market ? db.post.findMany({
      where: { published: true, featured: true, category: { slug: "financial-market" } },
      take: 3,
      orderBy: { publishedAt: "desc" },
      select: articleFields,
    }) : [],
  ]);
  const articles = [...latestPosts, ...featuredMarketArticles].sort((a, b) =>
    (b.publishedAt ?? b.createdAt).getTime() - (a.publishedAt ?? a.createdAt).getTime()
    || b.createdAt.getTime() - a.createdAt.getTime(),
  );

  return { settings, featuredPortfolios, articles, latestCerts, latestGalleries, services, testimonial };
}
