import sharp from "sharp";

// Never mutate or replace the input. Only the public copy is resized and encoded.
export async function photoPreview(bytes: Buffer, mime: string, optimize = true) {
  const image = sharp(bytes, { limitInputPixels: 100_000_000 });
  const meta = await image.metadata();
  const format = meta.format === "heif" && meta.compression === "av1" ? "avif" : meta.format;
  if (mime !== "image/" + format) throw new Error("Unexpected image format");
  const width = meta.autoOrient.width;
  const height = meta.pages && meta.pages > 1 ? meta.pageHeight || meta.height : meta.autoOrient.height;
  const source = { bytes, mime, width, height };
  if (!optimize || (meta.pages ?? 1) > 1) return source;
  const maxEdge = 3840;
  const withinBounds = Math.max(width, height) <= maxEdge;
  const clean = !meta.exif && !meta.iptc && !meta.xmp;
  if (clean && withinBounds && (bytes.length <= 200_000 || (format === "webp" || format === "avif") && bytes.length <= 900_000)) {
    return source;
  }
  const { data, info } = await image.rotate()
    .resize(maxEdge, maxEdge, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 92, smartSubsample: true, alphaQuality: 100 })
    .toBuffer({ resolveWithObject: true });
  if (clean && withinBounds && data.length >= bytes.length) return source;
  return { bytes: data, mime: "image/webp", width: info.width, height: info.height };
}
