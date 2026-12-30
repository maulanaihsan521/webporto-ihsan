import { db } from "@/lib/db";
import { startOfJakartaDay } from "@/lib/utils";

const DAY_MS = 86_400_000;
const PERIOD = 30;

// Raw visits are retained for 30 days. Use calendar days in WIB for every chart,
// anchored once per request so midnight cannot split a report into two periods.
export function visitWindow() {
  const gte = startOfJakartaDay(PERIOD - 1);
  return { gte, lt: new Date(gte.getTime() + PERIOD * DAY_MS) };
}

type VisitWindow = ReturnType<typeof visitWindow>;

export async function visitStats({ gte, lt }: VisitWindow) {
  // Prisma DateTime uses UTC timestamp(3). ISO UTC bounds keep this independent
  // of the PostgreSQL session timezone and only return one row per active day.
  const start = gte.toISOString();
  const rows = await db.$queryRaw<{ bucket: number; count: number }[]>`
    SELECT FLOOR(EXTRACT(EPOCH FROM ("createdAt" - ${start}::timestamp)) / 86400)::int AS bucket,
           COUNT(*)::int AS count
    FROM "Visitor"
    WHERE "createdAt" >= ${start}::timestamp AND "createdAt" < ${lt.toISOString()}::timestamp
    GROUP BY 1
  `;
  const counts = new Map(rows.map(({ bucket, count }) => [bucket, count]));
  const days = Array.from({ length: PERIOD }, (_, i) => ({
    date: new Date(gte.getTime() + i * DAY_MS).toISOString(),
    count: counts.get(i) ?? 0,
  }));
  const today = days[PERIOD - 1].count;
  const yesterday = days[PERIOD - 2].count;
  const week = days.slice(-7).reduce((sum, day) => sum + day.count, 0);
  const total = days.reduce((sum, day) => sum + day.count, 0);
  const change = yesterday ? Math.round(((today - yesterday) / yesterday) * 100) : null;

  return { days, today, yesterday, week, total, change };
}

export async function topVisitPaths(createdAt: VisitWindow, take: number) {
  const pages = await db.visitor.groupBy({
    by: ["path"],
    where: { createdAt },
    _count: true,
    orderBy: [{ _count: { path: "desc" } }, { path: "asc" }],
    take,
  });
  return pages.map((page) => ({ path: page.path, count: page._count }));
}
