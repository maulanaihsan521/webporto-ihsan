import Link from "next/link";
import { getBaseUrl } from "@/lib/server-site-config";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { SITE_URL } from "@/lib/site-config";
import { NextStep } from "@/components/profile-sections";
import { pageMetadata } from "@/lib/page-metadata";
import { safeJsonLd } from "@/lib/utils";
import { Mail, Phone, MapPin, MessageSquare, ArrowUpRight, ChevronDown, Github, Linkedin, Instagram, Facebook, Youtube } from "lucide-react";
import { isValidSocialUrl } from "@/lib/social-utils";
import { ContactForm } from "./contact-form";

export const metadata = pageMetadata(
  "/contact",
  "Kontak",
  "Ceritakan ide atau kebutuhan proyekmu, diskusikan rencana kerja sama, atau minta CV Maulana Ihsan Rohim.",
);

export default async function ContactPage() {
  const [settings, faqs] = await Promise.all([
    getSettings(),
    db.faq.findMany({
      where: { published: true },
      orderBy: { order: "asc" },
      take: 3,
    }),
  ]);

  const email = settings.owner_email || "";
  const phone = settings.owner_phone || "";
  const location = settings.owner_location || "";
  const whatsapp = settings.social_whatsapp || "";
  const github = settings.social_github || "";
  const linkedin = settings.social_linkedin || "";
  const instagram = settings.social_instagram || "";
  const facebook = settings.social_facebook || "";
  const youtube = settings.social_youtube || "";
  const mapEmbed = settings.map_embed || "";

  // (Task 14) URL halaman selalu domain produksi; dev lokal tetap host dev.
  const contactUrl = `${await getBaseUrl()}/contact`;
  // Extract the src URL from the iframe HTML, or use the value as-is if it's already a URL
  const mapSrc = (() => {
    const raw = mapEmbed.trim();
    if (!raw) return "";
    // If it contains an iframe tag, extract the src attribute
    const srcMatch = raw.match(/src=["']([^"']+)["']/i);
    if (srcMatch) return srcMatch[1];
    // Otherwise, assume it's already a URL
    return raw;
  })();

  const socials = [
    { name: "GitHub", url: github, icon: Github },
    { name: "LinkedIn", url: linkedin, icon: Linkedin },
    { name: "Instagram", url: instagram, icon: Instagram },
    { name: "Facebook", url: facebook, icon: Facebook },
    { name: "YouTube", url: youtube, icon: Youtube },
  ].filter((s) => isValidSocialUrl(s.url));

  // JSON-LD ContactPage — structured data untuk rich result Google
  // (selaras dengan Service di services, ProfilePage di experience).
  const ownerName = settings.owner_name || "Maulana Ihsan Rohim";
  const socialUrls = socials.map((s) => s.url);
  const contactJsonLd = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: "Hubungi Maulana Ihsan Rohim",
    url: contactUrl,
    inLanguage: "id-ID",
    mainEntity: {
      "@type": "Person",
      name: ownerName,
      url: SITE_URL,
      ...(email ? { email } : {}),
      ...(phone ? { telephone: phone } : {}),
      address: {
        "@type": "PostalAddress",
        addressLocality: location,
        addressCountry: "ID",
      },
      ...(socialUrls.length > 0 ? { sameAs: socialUrls } : {}),
    },
  };

  const priceKeys = ["digital-marketing", "social-media", "photography", "videography", "video-editing", "web-development"];
  const prices = Object.fromEntries(priceKeys.map(key => ["price_" + key, settings["price_" + key] || ""]));

  return (
    <div className="section-pad profile-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(contactJsonLd) }} />
      <div className="chapter-heading">
        <h1>Yuk, <em>ngobrol!</em></h1>
        <p>Ceritakan idemu, target waktunya, dan hasil yang kamu harapkan. Kalau masih mencari arah, kita bisa mulai dari pertanyaan sederhana.</p>
      </div>
      <ContactForm prices={settings.budget_estimator === undefined || settings.budget_estimator === "true" ? prices : undefined}>
        <aside className="reach-me">
          <h2>Kontak langsung</h2>
          {email && <a href={`mailto:${email}`}><Mail size={19} /><span>{email}</span></a>}
          {phone && <a href={`tel:${phone.replace(/[^0-9+]/g, "")}`}><Phone size={19} />{phone}</a>}
          {isValidSocialUrl(whatsapp) && (
            <a href={whatsapp} target="_blank" rel="noopener noreferrer"><MessageSquare size={19} /> Chat via WhatsApp <ArrowUpRight size={16} /></a>
          )}
          {location && <p><MapPin size={19} />{location}</p>}
          {socials.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4">
              {socials.map(s => (
                <a key={s.name} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.name}
                  className="size-11 grid place-items-center border rounded-full hover:text-primary hover:bg-accent">
                  <s.icon className="size-5" />
                </a>
              ))}
            </div>
          )}
        </aside>
      </ContactForm>

      {faqs.length > 0 && (
        <section className="bio-details mt-12">
          <div>
            <h2>Sebelum mulai</h2>
            <Link href="/faq" prefetch={false} className="text-link">Semua pertanyaan <ArrowUpRight /></Link>
          </div>
          <div>
            {faqs.map(f => (
              <details key={f.id}>
                <summary>{f.question} <ChevronDown size={18} className="shrink-0" /></summary>
                <p>{f.answer}</p>
              </details>
            ))}
          </div>
        </section>
      )}
      {mapSrc && (
        <details className="location-panel mt-12">
          <summary className="min-h-12 flex items-center gap-2 font-semibold cursor-pointer">
            <MapPin size={18} /> Lihat lokasi di peta <ChevronDown size={16} />
          </summary>
          <iframe src={mapSrc} title="Peta lokasi" loading="lazy" allowFullScreen referrerPolicy="no-referrer"
            className="w-full h-80 rounded-2xl mt-4 border" />
        </details>
      )}
      <NextStep title="Cari inspirasi untuk proyekmu?" href="/portfolio" label="Lihat karya" secondary={["/services", "Daftar layanan"]} />
    </div>
  );
}
