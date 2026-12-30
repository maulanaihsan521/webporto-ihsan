import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { MAX_MEDIA_BYTES, originalName, photoMime } from "@/lib/photo-upload";
import { downloadOriginal, prepareLargePhoto } from "@/lib/photo-storage";
import { isSupabaseStorageEnabled, isSupabaseStorageUrl } from "@/lib/supabase-storage";

const headers = { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" };

async function checkAccess() {
  const session = await getSession();
  if (session?.role !== "ADMIN") {
    return NextResponse.json({ error: "Akses khusus admin." }, { status: session ? 403 : 401 });
  }
}

export async function GET(req: NextRequest) {
  const denied = await checkAccess();
  if (denied) return denied;
  const id = req.nextUrl.searchParams.get("id");
  const item = id ? await db.media.findUnique({ where: { id }, select: { url: true, name: true } }) : null;
  const key = item && isSupabaseStorageUrl(item.url) && originalName(item.url);
  if (!item || !key) return NextResponse.json({ error: "Arsip tidak tersedia." }, { status: 404 });
  try {
    return NextResponse.redirect(await downloadOriginal(key, item.name), { status: 303, headers });
  } catch {
    return NextResponse.json({ error: "Arsip belum bisa diunduh." }, { status: 502 });
  }
}

export async function POST(req: NextRequest) {
  const denied = await checkAccess();
  if (denied) return denied;
  if (!isSupabaseStorageEnabled) return NextResponse.json({ local: true });
  const data = await req.json().catch(() => null);
  if (typeof data?.name !== "string" || !photoMime(data.name) ||
      !Number.isInteger(data.size) || data.size <= 0 || data.size > MAX_MEDIA_BYTES) {
    return NextResponse.json({ error: "Pilih foto hingga 20 MB." }, { status: 400 });
  }
  try {
    return NextResponse.json(await prepareLargePhoto(data.name), { headers });
  } catch {
    return NextResponse.json({ error: "Penyimpanan foto asli belum siap." }, { status: 502 });
  }
}
