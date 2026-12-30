// Run with Node 22.18+ from the repo. No network or database access needed.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { photoPreview } from "../src/lib/photo-preview.ts";
import { photoMime, originalName } from "../src/lib/photo-upload.ts";

const input = await sharp({ create: { width: 4800, height: 1200, channels: 3, background: "#154c9a" } })
  .withMetadata({ orientation: 6 }).jpeg().toBuffer();
const original = Buffer.from(input);
const preview = await photoPreview(input, photoMime("Foto.JPG"));
assert.deepEqual(input, original);
assert.equal(preview.mime, "image/webp");
assert.deepEqual([preview.width, preview.height], [960, 3840]);
assert.equal((await sharp(preview.bytes).metadata()).exif, undefined);
const untouched = await photoPreview(input, "image/jpeg", false);
assert.equal(untouched.bytes, input);
assert.deepEqual([untouched.width, untouched.height], [1200, 4800]);

for (const format of ["png", "webp", "gif", "avif"]) {
  const bytes = await sharp({ create: { width: 53, height: 77, channels: 4,
    background: { r: 34, g: 56, b: 98, alpha: 0.4 } } }).toFormat(format).toBuffer();
  const small = await photoPreview(bytes, photoMime("photo." + format));
  assert.deepEqual([small.width, small.height], [53, 77]);
  assert.equal(small.bytes, bytes);
}
await assert.rejects(photoPreview(Buffer.from("broken"), "image/jpeg"));
await assert.rejects(photoPreview(input, "image/png"));
const key = randomUUID() + ".jpg";
assert.equal(originalName("https://example.org/media/uploads/photos/" + key + ".webp"), key);
assert.equal(originalName("/uploads/legacy.webp"), undefined);
console.log("Photo upload checks passed");
