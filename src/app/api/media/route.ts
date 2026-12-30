import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { writeFile, mkdir, unlink } from "fs/promises";
import { existsSync } from "fs";
import path from "path";
import { isOssEnabled, uploadToOss, deleteFromOss } from "@/lib/oss";
import { isSupabaseStorageEnabled, uploadToSupabase, deleteFromSupabase, isSupabaseStorageUrl } from "@/lib/supabase-storage";
import { revalidatePublicPages } from "@/lib/revalidate";
import { randomUUID } from "node:crypto";
import { photoPreview } from "@/lib/photo-preview";
import { MAX_MEDIA_BYTES, originalName, photoMime } from "@/lib/photo-upload";
import { readLargePhoto, saveOriginal, deleteOriginal } from "@/lib/photo-storage";

export const maxDuration = 60;

const PUBLIC_UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");
const TMP_UPLOAD_DIR = "/tmp/uploads"; // Writable on Alibaba Cloud FC serverless

// SECURITY (Task 12): Allowlist ekstensi upload — tolak SVG/HTML/exe (stored-XSS
// via content-type serv asli / navigasi langsung). Semua upload kini admin-only.
const ALLOWED_EXTENSIONS = new Set([
  ".jpg", ".jpeg", ".png", ".gif", ".webp", ".avif",
  ".mp4", ".webm", ".mov", ".mp3", ".wav", ".ogg", ".m4a",
  ".pdf", ".zip", ".doc", ".docx", ".xls", ".xlsx", ".ppt", ".pptx", ".txt", ".csv",
]);
const BLOCKED_MIME = new Set([
  "text/html", "application/xhtml+xml", "image/svg+xml", "application/xml", "text/xml",
]);

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (session.role !== "ADMIN") return NextResponse.json({ error: "Forbidden: admin only" }, { status: 403 });
  const { searchParams } = new URL(req.url);
  const folder = searchParams.get("folder") || undefined;
  const type = searchParams.get("type");
  const q = searchParams.get("q");

  const where: any = {};
  if (folder) where.folder = folder;
  if (type) where.type = type;
  if (q) where.name = { contains: q };

  const media = await db.media.findMany({ where, orderBy: { createdAt: "desc" }, take: 200 });
  return NextResponse.json(media);
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (session.role !== "ADMIN") return NextResponse.json({ error: "Forbidden: admin only" }, { status: 403 });

    const formData = await req.formData();
    const files = formData.getAll("files").filter((entry): entry is File => typeof entry !== "string");
    const staged = formData.get("staged");
    if (typeof staged === "string" && isSupabaseStorageEnabled && !files.length) {
      files.push(await readLargePhoto(staged, String(formData.get("name") ?? "")));
    }
    if (!files.length) return NextResponse.json({ error: "Pilih file untuk diunggah." }, { status: 400 });
    const folder = (formData.get("folder") as string) || "/";

    // ITERATION 2026-08-26: Explicit type annotation untuk fix TS inference
    // error (sebelumnya `results = []` di-infer sebagai `never[]`).
    type UploadResult = { name: string; error: string } | {
      id: string; name: string; url: string; type: string;
      mimeType: string | null; size: number; folder: string;
      width: number | null; height: number | null; alt: string | null;
      createdAt: Date; updatedAt: Date;
    };
    const results: UploadResult[] = [];
    for (const file of files) {
      if (!file.size || file.size > MAX_MEDIA_BYTES) {
        results.push({ name: file.name, error: "File kosong atau melebihi 20 MB." });
        continue;
      }
      const ext = path.extname(file.name).toLowerCase();
      let mime = file.type || "application/octet-stream";

      // SECURITY (Task 12): gate ekstensi + MIME sebelum diproses/di-upload.
      if (!ALLOWED_EXTENSIONS.has(ext) || BLOCKED_MIME.has(mime)) {
        results.push({ name: file.name, error: `Tipe file tidak diizinkan (${ext || "tanpa ekstensi"})` });
        continue;
      }
      const input = Buffer.from(await file.arrayBuffer());
      let buffer: Buffer = input;
      let width: number | null = null;
      let height: number | null = null;
      const imageType = photoMime(file.name);
      const id = randomUUID();
      let filename = id + ext;
      let archive: string | undefined;

      if (imageType) {
        mime = imageType;
        try {
          const preview = await photoPreview(input, imageType, isSupabaseStorageEnabled);
          width = preview.width;
          height = preview.height;
          if (isSupabaseStorageEnabled) {
            archive = filename;
            mime = preview.mime;
            buffer = preview.bytes;
            filename = "photos/" + archive + (mime === "image/webp" ? ".webp" : ext);
          }
        } catch {
          results.push({ name: file.name, error: "Foto rusak, terlalu besar, atau formatnya tidak sesuai." });
          continue;
        }
      } else if (mime.startsWith("image/")) {
        results.push({ name: file.name, error: "Ekstensi gambar tidak sesuai." });
        continue;
      }

      let type = "DOCUMENT";
      if (mime.startsWith("image/")) type = "IMAGE";
      else if (mime.startsWith("video/")) type = "VIDEO";
      else if (mime.startsWith("audio/")) type = "AUDIO";
      else if (/(zip|rar|7z|tar|gz)/.test(ext)) type = "ARCHIVE";

      let url: string | undefined;
      try {
        if (archive && imageType) await saveOriginal(archive, input, imageType);
      } catch {
        results.push({ name: file.name, error: "Foto asli gagal disimpan. Coba lagi." });
        continue;
      }
      try {
        if (isSupabaseStorageEnabled) {
          // ✅ Supabase Storage: permanent cloud storage (survives re-deploys)
          url = await uploadToSupabase(`uploads/${filename}`, buffer, mime);
        } else if (isOssEnabled) {
          // ✅ OSS: Upload to cloud (permanent storage)
          const ossKey = `uploads/${filename}`;
          url = await uploadToOss(ossKey, buffer, mime);
        } else {
          // ✅ No OSS: Write to /tmp/uploads (writable on serverless) AND public/uploads (local dev)
          let written = false;

          // Try /tmp/uploads (serverless writable)
          try {
            await mkdir(TMP_UPLOAD_DIR, { recursive: true });
            const tmpPath = path.join(TMP_UPLOAD_DIR, filename);
            await writeFile(tmpPath, buffer);
            written = true;
          } catch {}

          // Also try public/uploads (local dev)
          try {
            await mkdir(PUBLIC_UPLOAD_DIR, { recursive: true });
            const publicPath = path.join(PUBLIC_UPLOAD_DIR, filename);
            await writeFile(publicPath, buffer);
            written = true;
          } catch {}

          if (!written) {
            results.push({ name: file.name, error: "Cannot save file. Filesystem not writable." });
            continue;
          }

          url = `/uploads/${filename}`;
        }

        const media = await db.media.create({
          data: {
            name: file.name,
            url,
            type,
            mimeType: mime,
            size: buffer.length,
            folder, width, height,
          },
        });
        results.push(media);
      } catch {
        if (archive) {
          if (url) await deleteFromSupabase(url);
          await deleteOriginal(archive);
        }
        results.push({ name: file.name, error: "File belum tersimpan. Silakan unggah kembali." });
      }
    }

    const ok = results.some(item => "url" in item);
    if (ok) revalidatePublicPages();
    return NextResponse.json({ ok, files: results });
  } catch {
    console.error("Media upload failed");
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (session.role !== "ADMIN") return NextResponse.json({ error: "Forbidden: admin only" }, { status: 403 });
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
    const media = await db.media.findUnique({ where: { id } });
    if (!media) return NextResponse.json({ error: "Not found" }, { status: 404 });

    if (isSupabaseStorageEnabled && isSupabaseStorageUrl(media.url)) {
      // ✅ Supabase Storage: delete from bucket
      const original = originalName(media.url);
      if (original) await deleteOriginal(original);
      await deleteFromSupabase(media.url);
    } else if (media.url.startsWith("http")) {
      await deleteFromOss(media.url);
    } else if (media.url.startsWith("/uploads/")) {
      const filename = media.url.replace("/uploads/", "");
      // Try delete from /tmp
      try {
        const tmpPath = path.join(TMP_UPLOAD_DIR, filename);
        if (existsSync(tmpPath)) await unlink(tmpPath);
      } catch {}
      // Try delete from public
      try {
        const publicPath = path.join(PUBLIC_UPLOAD_DIR, filename);
        if (existsSync(publicPath)) await unlink(publicPath);
      } catch {}
    }

    await db.media.delete({ where: { id } });
    revalidatePublicPages();
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (session.role !== "ADMIN") return NextResponse.json({ error: "Forbidden: admin only" }, { status: 403 });
    const body = await req.json();
    const { id, name, alt, folder } = body;
    const media = await db.media.update({
      where: { id },
      data: { name, alt, folder },
    });
    return NextResponse.json(media);
  } catch (e) {
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
