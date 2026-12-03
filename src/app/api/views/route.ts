import { NextRequest, NextResponse } from "next/server";

import { db } from "@/lib/db";

/**
 * VIEW COUNT API (ISR FIX 2026-12-03)
 *
 * Sebelumnya viewCount di-increment langsung di RSC (blog/[slug] dan
 * portfolio/[slug]). Setelah layout publik beralih ke ISR, halaman cached
 * tidak mengeksekusi kode RSC lagi → hitungan views macet. Increment kini
 * dilakukan client-side via komponen <ViewCounter> yang POST ke route ini.
 *
 * Catatan desain:
 * - Tidak pakai revalidatePath di sini — setiap view memicu revalidate
 *   akan meniadakan manfaat ISR. Angka yang tampil di halaman boleh sedikit
 *   stale (fresh saat ISR 5 menit berjalan / admin mengedit konten).
 * - Error selalu di-swallow dengan status generik — endpoint ini fire-and-
 *   forget dari client, kegagalan tidak boleh mengganggu UX.
 */
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => null)) as {
      slug?: unknown;
      type?: unknown;
    } | null;

    const slug = typeof body?.slug === "string" ? body.slug.slice(0, 200) : "";
    const type = body?.type === "portfolio" ? "portfolio" : "post";

    if (!slug) {
      return NextResponse.json({ ok: false, error: "slug required" }, { status: 400 });
    }

    if (type === "portfolio") {
      await db.portfolio.update({
        where: { slug },
        data: { viewCount: { increment: 1 } },
      });
    } else {
      await db.post.update({
        where: { slug },
        data: { viewCount: { increment: 1 } },
      });
    }

    return NextResponse.json({ ok: true });
  } catch {
    // Prisma P2025 (slug tidak ada) atau DB error — tidak fatal untuk UX.
    return NextResponse.json({ ok: false }, { status: 404 });
  }
}
