export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function formatDate(date: Date | string, opts?: Intl.DateTimeFormatOptions): string {
  const d = typeof date === "string" ? new Date(date) : date;
  // FIX 2026-09-17 (waktu admin Indonesia): default timeZone Asia/Jakarta.
  // Timezone eksplisit = server (Node UTC) dan client render string yang sama
  // → tetap aman dari hydration mismatch. Field tanggal-murni (publishedAt,
  // projectDate, issueDate) disimpan sebagai UTC midnight → di Jakarta tetap
  // render tanggal yang sama (+07 tidak melewati midnight). Field timestamp
  // (createdAt dsb.) kini tampil sesuai kalender Indonesia.
  return d.toLocaleDateString("id-ID", {
    ...(opts ?? { year: "numeric", month: "long", day: "numeric" }),
    timeZone: "Asia/Jakarta",
  });
}

export function formatDateShort(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("id-ID", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "Asia/Jakarta",
  });
}

export function formatDateTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  // FIX 2026-09-17: timestamp admin ditampilkan dalam WIB (sebelumnya UTC,
  // terlihat "mundur" 7 jam). Sufiks WIB eksplisit supaya tidak ambigu.
  return (
    d.toLocaleDateString("id-ID", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Jakarta",
    }) + " WIB"
  );
}

/**
 * FIX 2026-09-17 (waktu admin Indonesia): batas "awal hari" dalam zona
 * Asia/Jakarta, dikembalikan sebagai UTC instant (Date).
 * Dipakai query statistik admin (visitor "hari ini", tren harian, dsb.)
 * supaya bucket hari mengikuti kalender WIB — bukan midnight UTC server.
 *
 * WIB = UTC+7 tanpa DST sepanjang tahun → offset fixed aman dipakai.
 *
 * @param offsetDays 0 = hari ini (Jakarta), 1 = kemarin, dst.
 */
export function startOfJakartaDay(offsetDays = 0): Date {
  const JAKARTA_OFFSET_MS = 7 * 60 * 60 * 1000;
  // Waktu dinding Jakarta saat ini (ms sejak epoch "shifted"):
  const jakartaWallMs = Date.now() + JAKARTA_OFFSET_MS;
  // Truncate ke midnight waktu-dinding Jakarta, lalu geser offsetDays:
  const midnightWallMs =
    Math.floor(jakartaWallMs / 86_400_000) * 86_400_000 - offsetDays * 86_400_000;
  // Kembalikan sebagai UTC instant: 
  // contoh: 17 Sep 00:00 WIB = 16 Sep 17:00 UTC.
  return new Date(midnightWallMs - JAKARTA_OFFSET_MS);
}

export function timeAgo(date: Date | string, now = Date.now()): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const seconds = Math.floor((now - d.getTime()) / 1000);
  const intervals: [number, string][] = [
    [31536000, "tahun"],
    [2592000, "bulan"],
    [604800, "minggu"],
    [86400, "hari"],
    [3600, "jam"],
    [60, "menit"],
  ];
  for (const [secs, label] of intervals) {
    const count = Math.floor(seconds / secs);
    if (count >= 1) return `${count} ${label} lalu`;
  }
  return "Baru saja";
}

export function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  return text.slice(0, max).trim() + "...";
}

export function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim();
}

export function readingTime(html: string): number {
  const text = stripHtml(html);
  const words = text.split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 200));
}

export function formatNumber(n: number): string {
  if (n === undefined || n === null || isNaN(n)) return "0";
  return new Intl.NumberFormat("id-ID").format(n);
}

export function formatCurrency(n: number, currency = "IDR"): string {
  if (n === undefined || n === null || isNaN(n)) return "Rp 0";
  return new Intl.NumberFormat("id-ID", { style: "currency", currency, maximumFractionDigits: 0 }).format(n);
}

export function formatBytes(bytes: number): string {
  if (!bytes || isNaN(bytes) || bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function debounce<T extends (...args: any[]) => void>(fn: T, delay = 300) {
  let timer: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

export function parseJsonSafe<T>(str: string | null | undefined, fallback: T): T {
  if (!str) return fallback;
  try {
    return JSON.parse(str) as T;
  } catch {
    return fallback;
  }
}

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Validasi URL eksternal yang aman (hanya http/https).
 * Menolak scheme berbahaya seperti javascript:, data:, vbscript:
 * yang bisa dipakai untuk XSS via atribut href.
 */
export function isSafeHttpUrl(value: string | null | undefined): boolean {
  if (!value) return false;
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * SECURITY (Task 12): Serialize objek JSON-LD menjadi string yang aman
 * untuk disuntikkan ke <script type="application/ld+json">.
 *
 * JSON.stringify TIDAK meng-escape karakter "<" — string dari DB (judul post,
 * nama, dsb.) yang mengandung "</script>" bisa keluar dari elemen script
 * dan menyuntik markup (script injection). Karakter < > & U+2028 U+2029
 * di-escape ke bentuk \uXXXX yang valid di dalam string JSON.
 */
export function safeJsonLd(obj: unknown): string {
  return JSON.stringify(obj)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}
