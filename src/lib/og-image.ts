import { portraitSource } from "./portrait";

// Pre-sized JPEG for static pages. Keep custom artwork on the image proxy.
export const DEFAULT_OG_IMAGE = "/uploads/ihsan-g2.jpg";
export const DEFAULT_OG_IMAGE_URL = DEFAULT_OG_IMAGE;
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;

const SUPABASE_HOST_SUFFIXES = [".supabase.co", ".supabase.in"];

/**
 * Bentuk URL proxy untuk path aset lokal (di bawah /uploads).
 * Proxy membaca file, resize 1200x630, dan menyajikan JPEG < 300KB.
 */
function localOgProxyPath(path: string): string {
  return `/api/og-image?p=${encodeURIComponent(path)}`;
}

/**
 * URL og:image untuk metadata Next.js (openGraph.images / twitter.images).
 * Hasil SELALU berupa relative path (kecuali URL eksternal non-Supabase)
 * supaya di-resolve metadataBase → domain runtime yang benar.
 *
 * - null/undefined/kosong → gambar JPEG bawaan situs
 * - path lokal ("/uploads/..") → proxy terkompresi `/api/og-image?p=...`
 *   (FIX 2026-09-17: .webp lokal tidak dirender WhatsApp sebagai preview)
 * - URL Supabase → proxy terkompresi `/api/og-image?u=...` (JPG < 300KB)
 * - URL http(s) lain → apa adanya (mis. CDN eksternal milik sendiri)
 */
export function ogImageFor(src?: string | null): string {
  const value = (src ?? "").trim();
  if (!value || value === DEFAULT_OG_IMAGE) return DEFAULT_OG_IMAGE_URL;
  // Guard anti proxy ganda: nilai yang sudah berupa path proxy relatif
  // (mis. tersimpan di DB oleh admin) tidak di-proxy ulang — kalau tidak,
  // proxy mem-fetch dirinya sendiri dan mengonversi gambar dua kali.
  if (value.startsWith("/api/og-image")) return value;
  if (value.startsWith("/")) return localOgProxyPath(value);
  try {
    const u = new URL(value);
    if (SUPABASE_HOST_SUFFIXES.some((s) => u.hostname.endsWith(s))) {
      return `/api/og-image?u=${encodeURIComponent(value)}`;
    }
    return value;
  } catch {
    return DEFAULT_OG_IMAGE_URL;
  }
}

/**
 * URL og:image ABSOLUTE — untuk JSON-LD (schema.org image) & RSS yang TIDAK
 * di-resolve metadataBase oleh Next.js. `baseUrl` boleh URL lengkap apa pun;
 * path "/" di src me-reset ke origin (perilaku standar `new URL`).
 */
export function absoluteOgImage(src: string | null | undefined, baseUrl: string): string {
  const value = (src ?? "").trim();
  if (!value) return new URL(DEFAULT_OG_IMAGE_URL, baseUrl).toString();
  if (value.startsWith("/")) return new URL(value, baseUrl).toString();
  return value;
}

/**
 * Normalisasi og:image dari ADMIN SEO SETTING (seo_og_image) — nilainya
 * bebas: URL Supabase, URL absolut domain lama, atau path relatif.
 * - kosong → gambar JPEG bawaan situs
 * - path relatif → proxy terkompresi (FIX 2026-09-17: konversi WebP → JPEG)
 * - URL Supabase → proxy terkompresi (WhatsApp < 300KB)
 * - URL absolut aset /uploads di host BERBEDA dari runtime (mis. domain lama
 *   vercel.app yang menjawab redirect 308) → ambil path-nya saja supaya
 *   resolve ke domain runtime
 * - URL absolut lain (CDN eksternal) → apa adanya
 */
export function adminOgImageFor(value: string | null | undefined, runtimeOrigin: string): string {
  const v = (value ?? "").trim();
  if (!v || v.split(/[?#]/)[0].endsWith("/uploads/ihsan-portfolio.jpg") || portraitSource(v) === "/ihsan-cutout.webp" || v.split(/[?#]/)[0].endsWith("/brand/ihsan-portfolio-v1.jpg")) {
    return DEFAULT_OG_IMAGE_URL;
  }
  if (v.startsWith("/")) return ogImageFor(v);
  try {
    const u = new URL(v);
    if (u.pathname.startsWith("/uploads/") && u.origin !== runtimeOrigin) {
      // Aset situs sendiri tapi dihosting di domain lain → pakai path relatif
      // (lalu lewat proxy konversi via ogImageFor)
      return ogImageFor(u.pathname);
    }
    return ogImageFor(v);
  } catch {
    return DEFAULT_OG_IMAGE_URL;
  }
}
