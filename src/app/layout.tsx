import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";
import "./portfolio.css";
import "@/styles/editorial.css";
import "@/styles/collections.css";
import "@/styles/navigation.css";
import "@/styles/profile.css";
import "@/styles/gallery.css";
import "@/styles/detail.css";
import "@/styles/support.css";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";
import { Providers } from "@/components/providers";
import { SITE_CONFIG } from "@/lib/site-config";
import { getBaseUrl } from "@/lib/server-site-config";
import { getSettings } from "@/lib/settings";
import { canonicalUrl } from "@/lib/canonical";
import { OG_IMAGE_WIDTH, OG_IMAGE_HEIGHT, adminOgImageFor } from "@/lib/og-image";


const editorial = Instrument_Serif({
  variable: "--font-editorial",
  subsets: ["latin"],
  weight: "400",
  style: "italic",
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  preload: false,
  subsets: ["latin"],
});

// --- generateMetadata (dynamic, reads from DB with SITE_CONFIG fallback) ---
// This replaces the static `export const metadata` so that SEO settings
// saved via the admin panel actually affect the website's metadata tags.
export async function generateMetadata(): Promise<Metadata> {
  // Fetch SEO settings from database (cached 5s by settings lib)
  const settings = await getSettings();

  const dynamicSiteUrl = await getBaseUrl();

  // SEO values: DB setting → SITE_CONFIG fallback
  const metaTitle = settings.seo_meta_title || SITE_CONFIG.fullTitle;
  const metaDescription = settings.seo_meta_description || SITE_CONFIG.description;
  const metaKeywords = settings.seo_meta_keywords
    ? settings.seo_meta_keywords.split(",").map((k) => k.trim()).filter(Boolean)
    : [
        "Maulana Ihsan Rohim",
        "Digital Marketing",
        "Social Media",
        "Video Editor",
        "Financial Market",
        "Portfolio",
        "Freelancer",
      ];
  const ogTitle = settings.seo_og_title || metaTitle;
  const ogDescription = settings.seo_og_description || metaDescription;
  // og:image RELATIVE (di-resolve metadataBase = domain runtime).
  // FIX Task 22: sebelumnya SITE_CONFIG.ogImage (absolut dari env build-time
  // = domain lama vercel.app yang redirect 308) → preview WhatsApp gagal.
  // Nilai dari admin SEO panel dinormalisasi adminOgImageFor(): URL Supabase
  // → proxy terkompresi, aset /uploads di domain lama → path relatif runtime.
  const ogImage = adminOgImageFor(settings.seo_og_image, dynamicSiteUrl);
  // Google Search Console verification token.
  // Priority: DB setting (admin SEO panel) → env var NEXT_PUBLIC_GOOGLE_VERIFICATION.
  // Jangan hardcode token domain lama sebagai fallback — akan menyebabkan
  // GSC verification gagal untuk domain baru karena token tidak cocok.
  // Jika token kosong, meta tag verification tidak di-output (Google abaikan).
  const googleVerification = settings.seo_google_verification ||
    process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION ||
    "";
  const canonical = canonicalUrl(settings.seo_canonical_url, "/");
  const twitterHandle = settings.seo_twitter_handle || SITE_CONFIG.twitter;

  const metadata: Metadata = {
    metadataBase: new URL(dynamicSiteUrl),
    applicationName: SITE_CONFIG.name,
    title: {
      default: metaTitle,
      template: `%s | ${SITE_CONFIG.name}`,
    },
    description: metaDescription,
    keywords: metaKeywords,
    authors: [{ name: SITE_CONFIG.author, url: dynamicSiteUrl }],
    creator: SITE_CONFIG.author,
    publisher: SITE_CONFIG.author,
    icons: {
      icon: [
        { url: "/favicon.ico?v=g2", sizes: "16x16 32x32 48x48", type: "image/x-icon" },
        { url: "/favicon.svg", sizes: "any", type: "image/svg+xml" },
      ],
      apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
      shortcut: "/favicon.ico?v=g2",
    },
    manifest: "/manifest.json",
    appleWebApp: {
      capable: true,
      statusBarStyle: "default",
      title: SITE_CONFIG.name,
    },
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      type: "website",
      locale: "id_ID",
      siteName: SITE_CONFIG.name,
      url: canonical,
      images: [
        {
          url: ogImage,
          width: OG_IMAGE_WIDTH,
          height: OG_IMAGE_HEIGHT,
          alt: ogTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      site: twitterHandle,
      title: ogTitle,
      description: ogDescription,
      images: [ogImage],
    },
    alternates: {
      canonical,
      // Umumkan kehadiran RSS feed — crawler & reader bisa menemukannya
      // tanpa harus menebak URL /rss.xml.
      types: {
        "application/rss+xml": `${dynamicSiteUrl}/rss.xml`,
      },
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
  };

  // Only output verification meta tag if token is set
  // (empty content would render <meta name="google-site-verification" content="">
  //  which is invalid and would fail GSC verification)
  if (googleVerification) {
    metadata.verification = { google: googleVerification };
  }

  return metadata;
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafaf8" },
    { media: "(prefers-color-scheme: dark)", color: "#0d1118" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body
        className={`${jakarta.variable} ${editorial.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <Providers>
          {children}
          <SonnerToaster richColors position="top-right" />
        </Providers>
      </body>
    </html>
  );
}
