import type { Metadata } from "next";
import { DEFAULT_OG_IMAGE_URL, OG_IMAGE_HEIGHT, OG_IMAGE_WIDTH } from "./og-image";
import { SITE_CONFIG } from "./site-config";

/** Public landing pages share a cover. Detail pages keep their own artwork. */
export function pageMetadata(path: string, heading: string, description: string): Metadata {
  const title = `${heading} | ${SITE_CONFIG.name}`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      type: path === "/about" ? "profile" : "website",
      siteName: SITE_CONFIG.name,
      locale: SITE_CONFIG.locale,
      images: [{
        url: DEFAULT_OG_IMAGE_URL,
        width: OG_IMAGE_WIDTH,
        height: OG_IMAGE_HEIGHT,
        alt: `Portofolio ${SITE_CONFIG.name}`,
      }],
    },
    twitter: { card: "summary_large_image", title, description, images: [DEFAULT_OG_IMAGE_URL] },
  };
}
