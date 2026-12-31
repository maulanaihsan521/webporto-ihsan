import { SITE_URL } from "./site-config";

// A custom canonical may point to the original publisher of a syndicated post.
export function canonicalUrl(value: string | null | undefined, path: string): string {
  const fallback = new URL(path, SITE_URL).href;
  const input = value?.trim();
  if (!input || !/^(https?:\/\/|\/(?!\/))/i.test(input)) return fallback;
  try {
    const url = new URL(input, SITE_URL);
    if (url.username || url.password || !["https:", "http:"].includes(url.protocol)) return fallback;
    url.hash = "";
    return url.href;
  } catch {
    return fallback;
  }
}
