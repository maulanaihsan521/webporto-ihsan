// Optimasi logo-infinity.png (300KB, 1024px) -> WebP kecil untuk header/footer
// Header tampil 36px, footer 40px. 128px cukup untuk DPI 3x (120px).
import { createRequire } from "node:module";
const require = createRequire("/home/z/my-project/package.json");
const sharp = require("sharp");

const SRC = "/home/z/my-project/public/logo-infinity.png";
const OUT = "/home/z/my-project/public/logo-infinity.webp";

const meta = await sharp(SRC).metadata();
console.log("source:", meta.width, "x", meta.height, "alpha:", meta.hasAlpha);

// Pastikan resize menjaga rasio, kanvas transparan, lalu kompres WebP
await sharp(SRC)
  .resize(128, 128, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .webp({ quality: 90, alphaQuality: 100 })
  .toFile(OUT);

const out = await sharp(OUT).metadata();
const fs = await import("node:fs");
const size = fs.statSync(OUT).size;
console.log("output:", out.width, "x", out.height, (size / 1024).toFixed(1) + "KB");
