import { db } from "@/lib/db";
import { requireAdminSession } from "@/lib/admin-guard";
import { AdminDashboardClient } from "@/components/admin/dashboard-client";
import { topVisitPaths, visitStats, visitWindow } from "@/lib/visit-stats";

export const metadata = { title: "Dasbor" };

export default async function AdminDashboardPage() {
  const session = await requireAdminSession();
  const period = visitWindow();

  const [
    portfolioCount, postCount, galleryCount, certificateCount,
    messageCount, unreadCount, testimonialCount, skillCount,
    experienceCount, educationCount, serviceCount, faqCount,
    userCount, mediaCount, subscriberCount, marketArticleCount,
    pending, recentMessages, recentActivity, visitorStats, topPages,
  ] = await Promise.all([
    db.portfolio.count(),
    db.post.count(),
    db.gallery.count(),
    db.certificate.count(),
    db.message.count(),
    db.message.count({ where: { read: false } }),
    db.testimonial.count(),
    db.skill.count(),
    db.experience.count(),
    db.education.count(),
    db.service.count(),
    db.faq.count(),
    db.user.count(),
    db.media.count(),
    db.newsletter.count({ where: { active: true } }),
    // Artikel market kini = post blog kategori Financial Market (migrasi
    // 2026-09-19) — stat dihitung dari Post, bukan tabel MarketArticle legacy.
    db.post.count({ where: { category: { slug: "financial-market" } } }),
    db.comment.count({ where: { approved: false } }),
    db.message.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      select: { id: true, name: true, subject: true, message: true, read: true, createdAt: true },
    }),
    db.activityLog.findMany({
      take: 8,
      // Keep the human-facing login entry here. The full audit trail stays in the log.
      where: { action: { not: "LOGIN_SUCCESS" } },
      orderBy: { createdAt: "desc" },
      select: { id: true, action: true, entity: true, detail: true, createdAt: true, user: { select: { name: true } } },
    }),
    visitStats(period),
    topVisitPaths(period, 8),
  ]);

  const stats = {
    pending,
    portfolio: portfolioCount,
    posts: postCount,
    gallery: galleryCount,
    certificates: certificateCount,
    messages: messageCount,
    unread: unreadCount,
    testimonials: testimonialCount,
    skills: skillCount,
    experiences: experienceCount,
    educations: educationCount,
    services: serviceCount,
    faqs: faqCount,
    users: userCount,
    media: mediaCount,
    subscribers: subscriberCount,
    marketArticles: marketArticleCount,
  };

  return (
    <AdminDashboardClient
      stats={stats}
      recentMessages={recentMessages.map(({ message, createdAt, ...fields }) => ({
        ...fields,
        preview: (fields.subject || message).slice(0, 120),
        createdAt: createdAt.toISOString(),
      }))}
      recentActivity={recentActivity.map((a) => ({
        ...a,
        detail: a.action.startsWith("LOGIN") ? null : a.detail?.slice(0, 120) ?? null,
        createdAt: a.createdAt.toISOString(),
      }))}
      visitorStats={{ ...visitorStats, days: visitorStats.days.slice(-7) }}
      topPages={topPages}
      userName={session.name || "Admin"}
    />
  );
}
