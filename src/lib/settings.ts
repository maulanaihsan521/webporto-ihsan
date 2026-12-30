import { db } from "./db";

export type Settings = Record<string, string>;

// Cache settings in-memory for a short period to avoid hitting DB on every request.
// IMPORTANT: This cache is per-module-instance. In dev (Turbopack), server components
// and API routes share the same module instance, so clearSettingsCache() works.
// In production, this runs in the same server process.
let cache: Settings | null = null;
let cacheTime = 0;
const TTL = 5_000; // 5 seconds — short enough that changes appear quickly

let pending: Promise<Settings> | null = null;
let revision = 0;

export async function getSettings(): Promise<Settings> {
  if (cache && Date.now() - cacheTime < TTL) return cache;
  if (!pending) {
    const requested = revision;
    pending = readSettings(requested).finally(() => {
      if (requested === revision) pending = null;
    });
  }
  return pending;
}

async function readSettings(requested: number): Promise<Settings> {
  try {
    const rows = await db.setting.findMany({ select: { key: true, value: true } });
    const map: Settings = {};
    for (const r of rows) map[r.key] = r.value;
    if (requested === revision) {
      cache = map;
      cacheTime = Date.now();
    }
    return map;
  } catch {
    // ISR/PERF FIX: Jangan crash saat DB tidak terjangkau (mis. build-time
    // prerender tanpa DB, atau DB Supabase sempat down). Pakai cache lama
    // bila ada; kalau tidak, fallback konfigurasi statis supaya halaman
    // tetap bisa di-prerender/render — revalidatePublicPages() akan
    // menyegarkan konten begitu DB kembali hidup.
    if (cache) return cache;
    return {
      owner_name: "Maulana Ihsan Rohim",
      site_tagline: "Website, foto, video, dan pemasaran digital",
      // market_section undefined → isMarketEnabled() default ON (perilaku sama
      // seperti settings kosong dari DB).
    };
  }
}

export async function getSetting(key: string, fallback = ""): Promise<string> {
  const s = await getSettings();
  return s[key] ?? fallback;
}

// Toggle tampilan publik seluruh fitur Market (halaman /financial-market,
// link nav/footer, artikel market di home/blog/search/sitemap/RSS).
// Default ON: hanya "false" eksplisit yang menyembunyikan.
export function isMarketEnabled(s: Settings): boolean {
  return s.market_section !== "false";
}

export async function setSetting(key: string, value: string, group = "GENERAL", type = "TEXT") {
  await db.setting.upsert({
    where: { key },
    create: { key, value, group, type },
    update: { value, group, type },
  });
  clearSettingsCache();
}

export async function setSettings(items: { key: string; value: string; group?: string; type?: string }[]) {
  for (const item of items) {
    await db.setting.upsert({
      where: { key: item.key },
      create: { key: item.key, value: item.value, group: item.group ?? "GENERAL", type: item.type ?? "TEXT" },
      update: { value: item.value, group: item.group, type: item.type },
    });
  }
  clearSettingsCache();
}

export function clearSettingsCache() {
  cache = null;
  cacheTime = 0;
  pending = null;
  revision++;
}
