/**
 * Server-only site config — URL resolution untuk semua URL publik
 * (canonical, og:url, JSON-LD, sitemap.xml, robots.txt, rss.xml).
 *
 * FIX ISR (2026-12-03): getBaseUrl() TIDAK LAGI memanggil `headers()` dari
 * next/headers. Sebelumnya fungsi ini membaca host request (dengan try/catch
 * fallback) — di Next.js 16 akses `headers()` (meski di-catch) tetap
 * menandai route sebagai DYNAMIC, sehingga semua halaman publik di-SSR
 * penuh per request (TTFB ~1.5s+) meski `force-dynamic` sudah dihapus.
 *
 * URL publik kini DETERMINISTIK = domain produksi (SITE_URL):
 * - Selaras desain anti host-spoofing yang sudah ada sejak Task 14:
 *   "URL publik situs SELALU memakai domain produksi — BUKAN domain dari
 *   incoming request". Host palsu mustahil masuk canonical/og:url/JSON-LD.
 * - Build time dan runtime menghasilkan URL identik → halaman bisa
 *   di-prerender & ISR-cache (revalidate 300s) dengan aman.
 * - Perbedaan dev: og:image preview di localhost kini menunjuk domain
 *   produksi — tidak berdampak SEO (canonical memang domain produksi).
 *
 * File ini TIDAK BOLEH di-import di Client Component (mengimpor konstanta
 * dari site-config yang sama). Untuk client-side, pakai `SITE_URL` constant
 * dari `@/lib/site-config`.
 */
import { SITE_URL } from "@/lib/site-config";

/**
 * Origin URL untuk SEMUA URL publik (canonical, og:url, JSON-LD, sitemap,
 * robots, RSS) — selalu domain produksi. Async demi kompatibilitas dengan
 * ~13 call site `await getBaseUrl()` tanpa perubahan massal.
 */
export async function getBaseUrl(): Promise<string> {
  return SITE_URL;
}
