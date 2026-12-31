import type { Metadata } from "next";
import { db } from "./db";
import { getSettings } from "./settings";
import { ogImageFor, OG_IMAGE_HEIGHT, OG_IMAGE_WIDTH } from "./og-image";
import { shareArtwork, sharePages } from "./share-pages";
import { SITE_CONFIG } from "./site-config";

export async function latestBlogCard() {
  const post = await db.post.findFirst({
    where: { published: true },
    orderBy: { publishedAt: "desc" },
    select: { coverImage: true, ogImage: true },
  }).catch(() => null);
  const url = ogImageFor(post?.ogImage || post?.coverImage);
  return url.startsWith("/api/og-image?") ? url + "&layout=blog" : "/uploads/share/blog.jpg";
}

export async function pageMetadata(path: string): Promise<Metadata> {
  const { title, description } = sharePages[path];
  const custom = (await getSettings())["seo_card" + path];
  const image = custom ? ogImageFor(custom) : path === "/blog"
    ? await latestBlogCard() : shareArtwork(path);
  return {
    title: { absolute: title + " | " + SITE_CONFIG.name },
    description,
    alternates: { canonical: path, types: { "application/rss+xml": "/rss.xml" } },
    ...(["/search", "/sitemap"].includes(path) && { robots: { index: false, follow: true } }),
    openGraph: {
      title, description, url: path,
      type: path === "/about" ? "profile" : "website",
      siteName: SITE_CONFIG.name,
      locale: SITE_CONFIG.locale,
      images: [{ url: image, width: OG_IMAGE_WIDTH, height: OG_IMAGE_HEIGHT, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
