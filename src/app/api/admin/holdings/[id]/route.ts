import { holdingInput } from "@/lib/market-input";
import { NextRequest, NextResponse } from "next/server";
import { revalidatePublicPages } from "@/lib/revalidate";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.role !== "ADMIN") return NextResponse.json({ error: "Forbidden: admin only" }, { status: 403 });
  const { id } = await params;
  const result = holdingInput.safeParse(await req.json().catch(() => null));
  if (!result.success) return NextResponse.json({ error: "Data aset tidak lengkap atau tidak valid." }, { status: 400 });
  const item = await db.portfolioHolding.update({ where: { id }, data: result.data });
  revalidatePublicPages();
  return NextResponse.json(item);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.role !== "ADMIN") return NextResponse.json({ error: "Forbidden: admin only" }, { status: 403 });
  const { id } = await params;
  await db.portfolioHolding.delete({ where: { id } });
  revalidatePublicPages();
  return NextResponse.json({ ok: true });
}
