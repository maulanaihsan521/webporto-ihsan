import Link from "next/link";
import { Github, Linkedin, Instagram, Facebook, Youtube, Mail, MessageCircle } from "lucide-react";
import { getSettings, isMarketEnabled } from "@/lib/settings";
import { CookieSettingsButton } from "@/components/cookie-consent";
import { WhatsAppFloat } from "@/components/whatsapp-float";
import { isValidSocialUrl } from "@/lib/social-utils";

export async function SiteFooter() {
  const s = await getSettings();
  const socials = [
    { icon: Github, href: s.social_github, label: "GitHub" },
    { icon: Linkedin, href: s.social_linkedin, label: "LinkedIn" },
    { icon: Instagram, href: s.social_instagram, label: "Instagram" },
    { icon: Facebook, href: s.social_facebook, label: "Facebook" },
    { icon: Youtube, href: s.social_youtube, label: "YouTube" },
    { icon: MessageCircle, href: s.social_whatsapp, label: "WhatsApp" },
  ].filter(social => isValidSocialUrl(social.href));
  if (s.owner_email) socials.push({ icon: Mail, href: `mailto:${s.owner_email}`, label: "Email" });
  const directory = [
    ["/about", "Tentang"], ["/experience", "Pengalaman"], ["/education", "Pendidikan"],
    ["/skills", "Keahlian"], ["/certificates", "Sertifikat"], ["/portfolio", "Karya"],
    ["/services", "Layanan"], ["/testimonials", "Testimoni"], ["/gallery", "Galeri"], ["/blog", "Blog"],
    ...(isMarketEnabled(s) ? [["/financial-market", "Pasar keuangan"]] : []),
    ["/faq", "FAQ"], ["/contact", "Kontak"], ["/search", "Cari"],
  ];
  return (
    <footer className="site-footer section-pad">
      <div className="footer-line">
        <Link href="/" prefetch={false} aria-label="Ihsan — Beranda" className="wordmark">ihsan<span>.</span></Link>
        <div className="flex flex-wrap gap-1">
          {socials.map(({ icon: Icon, label, href }) => (
            <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}
              className="grid place-items-center size-11 rounded-full hover:bg-accent hover:text-primary">
              <Icon className="size-5" />
            </a>
          ))}
        </div>
      </div>
      <nav aria-label="Jelajahi situs" className="footer-links">
        {directory.map(([href, label]) => <Link key={href} href={href} prefetch={false}>{label}</Link>)}
      </nav>
      <div className="footer-line border-t mt-4 pt-3 text-sm text-muted-foreground">
        <p>© {new Date().getFullYear()} {s.owner_name || "Maulana Ihsan Rohim"}</p>
        <div className="flex flex-wrap items-center gap-x-4 [&>a]:inline-flex [&>a]:min-h-10 [&>a]:items-center">
          <Link href="/sitemap" prefetch={false}>Peta situs</Link>
          <Link href="/privacy-policy" prefetch={false}>Privasi</Link>
          <Link href="/terms" prefetch={false}>Ketentuan</Link>
          <CookieSettingsButton />
        </div>
      </div>
      {s.whatsapp_float !== "false" && <WhatsAppFloat whatsappUrl={s.social_whatsapp} />}
    </footer>
  );
}
