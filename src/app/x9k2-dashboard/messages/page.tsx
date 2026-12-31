import { db } from "@/lib/db";
import { requireAdminSession } from "@/lib/admin-guard";
import { MessagesManager } from "./messages-manager";

export const metadata = { title: "Pesan" };

export default async function AdminMessagesPage({ searchParams }: {
  searchParams: Promise<{ id?: string | string[]; filter?: string | string[] }>;
}) {
  await requireAdminSession();

  const messages = await db.message.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  const data = messages.map((m) => ({
    id: m.id,
    name: m.name,
    email: m.email,
    phone: m.phone,
    subject: m.subject,
    message: m.message,
    read: m.read,
    starred: m.starred,
    replied: m.replied,
    reply: m.reply,
    createdAt: m.createdAt.toISOString(),
  }));

  const { id, filter } = await searchParams;
  const unreadOnly = filter === "unread";
  const selected = data.find((m) => m.id === id && (!unreadOnly || !m.read));
  return (
    <MessagesManager
      key={selected?.id ?? (unreadOnly ? "unread" : "inbox")}
      data={data}
      initialId={selected?.id}
      unreadOnly={unreadOnly}
    />
  );
}
