import { SITE_URL } from "./site-config";
import { portraitSource } from "./portrait";

// Pre-sized JPEG for static pages. Keep custom artwork on the image proxy.
export const DEFAULT_OG_IMAGE = "/uploads/ihsan-g2.jpg";
export const DEFAULT_OG_IMAGE_URL = DEFAULT_OG_IMAGE;
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;

const SUPABASE_HOST_SUFFIXES = [".supabase.co", ".supabase.in"];

// Named crops shared by the editor and the JPEG renderer.
export const positions = {
  contain: "Utuh", centre: "Tengah", north: "Atas", south: "Bawah",
  west: "Kiri", east: "Kanan", attention: "Otomatis",
};

export function splitFrame(value: string) {
  // Store the crop on the OG override only. Never change the source asset.
  const [src, frame] = value.split("#og=");
  return { src, frame: Object.hasOwn(positions, frame) ? frame : "contain" };
}

export function shareTitle(value: string) {
  const clean = value.replace(/\s+/g, " ").trim().replace(/ (?:—|\|) (?:Maulana Ihsan Rohim|Portfolio|Blog|Sertifikat)$/i, "");
  if (clean.length <= 65) return clean;
  const short = clean.split(/ — |: /)[0];
  if (short.length >= 20 && short.length <= 65) return short;
  return clean.slice(0, 65).replace(/\s+\S*$/, "").trimEnd() + "…";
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
  const {src: value, frame} = splitFrame((src ?? "").trim());
  if (!value || value === DEFAULT_OG_IMAGE) return DEFAULT_OG_IMAGE_URL;
  if (value.startsWith("/api/og-image?")) return value;
  try {
    const url = new URL(value, SITE_URL);
    if (url.protocol !== "https:") return DEFAULT_OG_IMAGE_URL;
    const params = new URLSearchParams({ fit: frame });
    if (url.origin === SITE_URL && url.pathname.startsWith("/uploads/")) {
      params.set("p", url.pathname);
    } else if (SUPABASE_HOST_SUFFIXES.some(s => url.hostname.endsWith(s))) {
      params.set("u", url.href);
    } else {
      return value.startsWith("https://") ? value : DEFAULT_OG_IMAGE_URL;
    }
    return "/api/og-image?" + params;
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
      return ogImageFor(u.pathname + u.hash);
    }
    return ogImageFor(v);
  } catch {
    return DEFAULT_OG_IMAGE_URL;
  }
}
