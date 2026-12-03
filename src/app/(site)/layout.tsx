import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { MobileBottomNav } from "@/components/mobile-bottom-nav";
import { CookieConsent } from "@/components/cookie-consent";
import { VisitorTracker } from "@/components/visitor-tracker";
import { SiteAmbience } from "@/components/site-ambience";
import { getSettings, isMarketEnabled } from "@/lib/settings";

// ISR (PERF FIX 2026-12-03): HAPUS force-dynamic — sebelumnya SEMUA halaman
// publik di-SSR penuh per request (TTFB ~1.5s+ karena roundtrip Prisma ke
// Supabase pooler di setiap kunjungan; user komplain situs "berat").
//
// Sekarang halaman publik di-cache (ISR 5 menit) dan admin mutation sudah
// memanggil revalidatePublicPages() (lihat src/lib/revalidate.ts) yang
// ter-wire ke ~45 route admin — perubahan CMS tetap langsung tampil.
//
// Ketahanan build/prerender:
// - getSettings() kini punya fallback try/catch (DB down → konfigurasi statis).
// - Halaman yang memakai searchParams tetap dynamic per request (perilaku Next).
// - Halaman detail/list tidak lagi memanggil headers() langsung — pakai
//   getBaseUrl() yang prerender-safe (fallback ke domain produksi).
export const revalidate = 300;

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  const marketEnabled = isMarketEnabled(settings);
  return (
    <div className="relative min-h-screen flex flex-col">
      {/* Dekorasi latar light & dark — wave/blob/dot-grid di belakang konten (z -10) */}
      <SiteAmbience />
      <SiteHeader marketEnabled={marketEnabled} />
      {/* A11Y (Task 12): skip link — user keyboard langsung lompat ke konten
          tanpa harus men-tab seluruh navbar (situs header fixed). */}
      <a
        href="#konten-utama"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground"
      >
        Langsung ke konten utama
      </a>
      <main id="konten-utama" className="flex-1 pt-20 pb-20 lg:pb-0">{children}</main>
      <SiteFooter />
      <MobileBottomNav />
      <CookieConsent />
      <VisitorTracker />
    </div>
  );
}
