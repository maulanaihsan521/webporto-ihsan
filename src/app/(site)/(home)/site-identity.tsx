import { SITE_CONFIG, SITE_URL } from "@/lib/site-config";
import { filterValidSocials } from "@/lib/social-utils";
import { portraitSource } from "@/lib/portrait";
import { safeJsonLd } from "@/lib/utils";
import type { Settings } from "@/lib/settings";

export function SiteIdentity({ settings }: { settings: Settings }) {
  const portrait = portraitSource(settings.owner_photo || "/ihsan-cutout.webp");
  const sameAs = filterValidSocials({
    github: settings.social_github,
    linkedin: settings.social_linkedin,
    instagram: settings.social_instagram,
    tiktok: settings.social_tiktok,
    youtube: settings.social_youtube,
    facebook: settings.social_facebook,
  });
  const person = {
    "@type": "Person",
    "@id": SITE_URL + "/#ihsan",
    name: settings.owner_name?.trim() || SITE_CONFIG.name,
    alternateName: SITE_CONFIG.alternateName,
    url: SITE_URL + "/about",
    image: portrait.startsWith("/") ? SITE_URL + portrait : portrait,
    knowsAbout: ["Pengembangan website", "Fotografi", "Produksi video", "Pemasaran digital"],
    ...(sameAs.length ? { sameAs } : {}),
  };
  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": SITE_URL + "/#website",
    name: SITE_CONFIG.name,
    alternateName: SITE_CONFIG.alternateName,
    url: SITE_URL + "/",
    inLanguage: "id-ID",
    description: settings.seo_meta_description || SITE_CONFIG.description,
    publisher: person,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: SITE_URL + "/search?q={search_term_string}",
      },
      "query-input": "required name=search_term_string",
    },
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(website) }} />;
}
