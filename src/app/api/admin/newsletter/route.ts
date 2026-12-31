import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.role !== "ADMIN") return NextResponse.json({ error: "Forbidden: admin only" }, { status: 403 });
  const subscribers = await db.newsletter.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json(subscribers);
}

export async function DELETE(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.role !== "ADMIN") return NextResponse.json({ error: "Forbidden: admin only" }, { status: 403 });
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id")?.trim();
  if (id) {
    await db.newsletter.delete({ where: { id } });
  } else if (!searchParams.has("id") && searchParams.get("scope") === "inactive") {
    await db.newsletter.deleteMany({ where: { active: false } });
  } else {
    return NextResponse.json({ error: "Pilih pelanggan yang akan dihapus." }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}

export async function PATCH(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.role !== "ADMIN") return NextResponse.json({ error: "Forbidden: admin only" }, { status: 403 });
  const body = await req.json().catch(() => null);
  if (typeof body?.id !== "string" || !body.id.trim() || typeof body.active !== "boolean") {
    return NextResponse.json({ error: "Data pelanggan tidak valid." }, { status: 400 });
  }
  const { id, active } = body;
  await db.newsletter.update({ where: { id }, data: { active } });
  return NextResponse.json({ ok: true });
}
