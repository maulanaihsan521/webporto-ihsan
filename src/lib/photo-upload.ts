export const MAX_MEDIA_BYTES = 20 * 1024 * 1024;
const formats: Record<string, string> = {
  jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png",
  webp: "image/webp", gif: "image/gif", avif: "image/avif",
};

export function photoMime(name: string) {
  const ext = name.toLowerCase().split(".").pop() ?? "";
  return Object.hasOwn(formats, ext) ? formats[ext] : undefined;
}

// Only new paired objects use this namespace. Old media never imply a backup.
export function originalName(url: string) {
  return url.match(/\/uploads\/photos\/([a-f0-9-]{36}\.(?:jpe?g|png|webp|gif|avif))\.(?:webp|gif|png|jpe?g|avif)$/i)?.[1];
}
