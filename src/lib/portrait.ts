// Only the existing CMS asset has a matching cutout. Respect future uploads.
export function portraitSource(source: string) {
  const path = source.split(/[?#]/)[0];
  const current = path.endsWith("/brand/ihsan-cutout-v1.webp") ||
    path.endsWith("/1785264329034_ChatGPT_Image_29_Jul_2026__01_30_03.webp");
  return current ? "/ihsan-cutout.webp" : source;
}
