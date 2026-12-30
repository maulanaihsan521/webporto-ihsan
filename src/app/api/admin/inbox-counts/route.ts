import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const user = await getSession();
  if (!user || user.role !== "ADMIN") {
    return Response.json({ error: "Akses ditolak" }, { status: user ? 403 : 401 });
  }
  const [unread, pending] = await Promise.all([
    db.message.count({ where: { read: false } }),
    db.comment.count({ where: { approved: false } }),
  ]);
  return Response.json({ unread, pending }, { headers: { "Cache-Control": "no-store" } });
}
