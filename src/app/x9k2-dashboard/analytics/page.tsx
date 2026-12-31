import { db } from "@/lib/db";
import { requireAdminSession } from "@/lib/admin-guard";
import { topVisitPaths, visitStats, visitWindow } from "@/lib/visit-stats";
import { AnalyticsManager } from "./analytics-manager";

export const metadata = { title: "Analitik" };

export default async function AdminAnalyticsPage() {
  await requireAdminSession();
  const createdAt = visitWindow();
  const [{ today, week, total, days }, devices, browsers, pages] = await Promise.all([
    visitStats(createdAt),
    db.visitor.groupBy({
      by: ["device"],
      where: { createdAt },
      _count: true,
      orderBy: { _count: { device: "desc" } },
    }),
    db.visitor.groupBy({
      by: ["browser"],
      where: { createdAt },
      _count: true,
      orderBy: { _count: { browser: "desc" } },
    }),
    topVisitPaths(createdAt, 10),
  ]);

  return (
    <AnalyticsManager
      stats={{
        total, today, week, daily: days,
        byDevice: devices.map((d) => ({ name: d.device || "Lainnya", value: d._count })),
        byBrowser: browsers.map((b) => ({ name: b.browser || "Lainnya", value: b._count })),
        byPath: pages.map((p) => ({ name: p.path, value: p.count })),
      }}
    />
  );
}
