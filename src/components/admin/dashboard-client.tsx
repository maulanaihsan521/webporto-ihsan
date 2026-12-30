"use client";

import Link from "next/link";
import {
  Briefcase, FileText, Image as ImageIcon, Award, Mail, Star, Code2,
  Clock, GraduationCap, Settings, HelpCircle, Users, FolderOpen, MailCheck,
  TrendingUp, Activity, ArrowUpRight, ArrowDownRight, Eye, MessageSquare,
  CheckCircle2, type LucideIcon,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getInitials, formatNumber } from "@/lib/utils";
import { isVisitPath } from "@/lib/visit-labels";
import { RelativeTime } from "@/components/relative-time";
import {
  AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid,
} from "recharts";

interface Stats {
  portfolio: number; posts: number; gallery: number; certificates: number;
  messages: number; unread: number; testimonials: number; skills: number;
  experiences: number; educations: number; services: number; faqs: number;
  pending: number; users: number; media: number; subscribers: number; marketArticles: number;
}

interface RecentMessage { id: string; name: string; preview: string; read: boolean; createdAt: string; }
interface RecentActivity { id: string; action: string; entity: string; detail: string | null; createdAt: string; user: { name: string | null } | null; }
interface VisitorStats { today: number; yesterday: number; week: number; total: number; days: { date: string; count: number }[]; change: number | null; }
interface TopPage { path: string; count: number; }

export function AdminDashboardClient({
  stats, recentMessages, recentActivity, visitorStats, topPages, userName,
}: {
  stats: Stats;
  recentMessages: RecentMessage[];
  recentActivity: RecentActivity[];
  visitorStats: VisitorStats;
  topPages: TopPage[];
  userName: string;
}) {
  const statCards: { label: string; value: number; icon: LucideIcon; href: string; color: string }[] = [
    { label: "Portofolio", value: stats.portfolio, icon: Briefcase, href: "/x9k2-dashboard/portfolio", color: "from-amber-400/20 to-orange-400/20 text-amber-500" },
    { label: "Artikel", value: stats.posts, icon: FileText, href: "/x9k2-dashboard/blog", color: "from-teal-400/20 to-cyan-400/20 text-teal-500" },
    { label: "Galeri", value: stats.gallery, icon: ImageIcon, href: "/x9k2-dashboard/gallery", color: "from-violet-400/20 to-purple-400/20 text-violet-500" },
    { label: "Sertifikat", value: stats.certificates, icon: Award, href: "/x9k2-dashboard/certificates", color: "from-rose-400/20 to-pink-400/20 text-rose-500" },
    { label: "Pesan", value: stats.messages, icon: Mail, href: "/x9k2-dashboard/messages", color: "from-blue-400/20 to-indigo-400/20 text-blue-500" },
    { label: "Komentar menunggu", value: stats.pending, icon: MessageSquare, href: "/x9k2-dashboard/comments", color: "text-sky-500" },
    { label: "Testimoni", value: stats.testimonials, icon: Star, href: "/x9k2-dashboard/testimonials", color: "from-yellow-400/20 to-amber-400/20 text-yellow-500" },
    { label: "Keahlian", value: stats.skills, icon: Code2, href: "/x9k2-dashboard/skills", color: "from-green-400/20 to-emerald-400/20 text-green-500" },
    { label: "Pengalaman", value: stats.experiences, icon: Clock, href: "/x9k2-dashboard/experience", color: "from-cyan-400/20 to-sky-400/20 text-cyan-500" },
    { label: "Pendidikan", value: stats.educations, icon: GraduationCap, href: "/x9k2-dashboard/education", color: "from-fuchsia-400/20 to-pink-400/20 text-fuchsia-500" },
    { label: "Layanan", value: stats.services, icon: Settings, href: "/x9k2-dashboard/services", color: "from-orange-400/20 to-red-400/20 text-orange-500" },
    { label: "FAQ", value: stats.faqs, icon: HelpCircle, href: "/x9k2-dashboard/faq", color: "from-lime-400/20 to-green-400/20 text-lime-500" },
    { label: "Pengguna", value: stats.users, icon: Users, href: "/x9k2-dashboard/users", color: "from-indigo-400/20 to-violet-400/20 text-indigo-500" },
    { label: "Berkas media", value: stats.media, icon: FolderOpen, href: "/x9k2-dashboard/media", color: "from-stone-400/20 to-zinc-400/20 text-stone-500" },
    { label: "Pelanggan buletin", value: stats.subscribers, icon: MailCheck, href: "/x9k2-dashboard/newsletter", color: "from-emerald-400/20 to-teal-400/20 text-emerald-500" },
    { label: "Artikel pasar", value: stats.marketArticles, icon: TrendingUp, href: "/x9k2-dashboard/blog", color: "from-green-400/20 to-lime-400/20 text-green-500" },
  ];

  const chartData = visitorStats.days.map((d) => ({
    // FIX 2026-09-17: label hari eksplisit Asia/Jakarta — bucket data sudah
    // midnight WIB, label harus render di zona yang sama di browser mana pun.
    name: new Date(d.date).toLocaleDateString("id-ID", { weekday: "short", day: "numeric", timeZone: "Asia/Jakarta" }),
    visitors: d.count,
  }));

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="relative overflow-hidden rounded-3xl glass-strong p-5 sm:p-6">
        <div className="absolute -top-12 -right-12 size-48 rounded-full bg-primary/15 blur-3xl" />
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm text-muted-foreground mb-1">Selamat datang,</p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{userName}</h1>
            <p className="text-sm text-muted-foreground mt-1">Ringkasan kunjungan dan konten situsmu.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild className="rounded-xl">
              <Link href="/"><Activity className="size-4" /> Lihat situs</Link>
            </Button>
            <Button asChild variant="outline" className="rounded-xl glass">
              <Link href="/x9k2-dashboard/portfolio"><Briefcase className="size-4" /> Kelola karya</Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Visitor stats */}
      <div className="studio-stats grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard icon={Eye} label="Hari ini" value={visitorStats.today} change={visitorStats.change} color="text-teal-500" />
        <StatCard icon={Eye} label="7 hari terakhir" value={visitorStats.week} color="text-violet-500" />
        <StatCard icon={Eye} label="30 hari terakhir" value={visitorStats.total} color="text-amber-500" />
        <Link href="/x9k2-dashboard/messages?filter=unread" className="rounded-2xl hover:text-primary [&>[data-slot=card]]:hover:border-primary">
          <StatCard icon={MessageSquare} label="Pesan belum dibaca" value={stats.unread} color="text-emerald-500" />
        </Link>
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2 rounded-2xl p-5 glass min-w-0 overflow-clip">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold">Tren kunjungan</h2>
              <p className="text-xs text-muted-foreground">7 hari terakhir (WIB)</p>
            </div>
            <Link href="/x9k2-dashboard/analytics" className="inline-flex min-h-10 items-center gap-1 text-sm font-medium text-primary hover:underline">
              Analitik <ArrowUpRight className="size-4" />
            </Link>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorVis" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis allowDecimals={false} width={38} stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{
                  background: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: "0.75rem",
                  fontSize: "0.875rem",
                }}
              />
              <Area type="monotone" name="Kunjungan" dataKey="visitors" stroke="var(--primary)" strokeWidth={2} fill="url(#colorVis)" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <Card className="rounded-2xl p-5 glass">
          <h2 className="font-semibold">Halaman populer</h2>
          <p className="-mt-3 text-xs text-muted-foreground">30 hari terakhir</p>
          <div className="space-y-3">
            {topPages.length === 0 && <p className="text-sm text-muted-foreground">Belum ada data</p>}
            {topPages.map((p, i) => (
              <div key={p.path} className="flex items-center gap-3">
                <span className="text-xs font-bold text-muted-foreground w-5">{i + 1}</span>
                {isVisitPath(p.path) ? (
                  <Link href={p.path} prefetch={false} className="flex-1 text-sm truncate hover:text-primary" title={p.path}>
                    {p.path}
                  </Link>
                ) : <span className="flex-1 text-sm truncate">{p.path}</span>}
                <Badge variant="secondary" className="rounded-full">{formatNumber(p.count)}</Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Content stats grid */}
      <div>
        <h2 className="font-semibold mb-3 px-1">Ringkasan konten</h2>
        <div className="studio-shortcuts grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
          {statCards.map((s) => (
            <Link key={s.label} href={s.href} prefetch={false} className="group rounded-2xl">
              <Card className="glass h-full flex-row flex-wrap items-center gap-2 rounded-2xl p-3.5 group-hover:border-primary sm:gap-3">
                <div className={`flex size-9 items-center justify-center rounded-xl bg-primary/5 ${s.color}`}>
                  <s.icon className="size-5" />
                </div>
                <span className="min-w-0 grow text-sm text-muted-foreground max-sm:order-last max-sm:basis-full">{s.label}</span>
                <strong className="ml-auto text-xl tabular-nums">{formatNumber(s.value)}</strong>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent messages + activity */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="rounded-2xl p-5 glass">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h2 className="font-semibold">Pesan terbaru</h2>
            <Button asChild variant="ghost" size="sm" className="rounded-lg">
              <Link href="/x9k2-dashboard/messages">Lihat semua</Link>
            </Button>
          </div>
          <div className="space-y-3">
            {recentMessages.length === 0 && <p className="text-sm text-muted-foreground">Belum ada pesan</p>}
            {recentMessages.map((m) => (
              <Link key={m.id} href={`/x9k2-dashboard/messages?id=${encodeURIComponent(m.id)}#message-panel`} prefetch={false} className="flex items-start gap-3 p-3 rounded-xl hover:bg-accent transition-colors">
                <Avatar className="size-9">
                  <AvatarFallback className="bg-primary/15 text-primary text-xs">{getInitials(m.name)}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium truncate">{m.name}</p>
                    {!m.read && <span className="size-1.5 rounded-full bg-red-500 shrink-0"><span className="sr-only">Belum dibaca</span></span>}
                  </div>
                  <p className="text-xs text-muted-foreground truncate">{m.preview}</p>
                  <p className="text-xs text-muted-foreground mt-0.5"><RelativeTime date={m.createdAt} /></p>
                </div>
              </Link>
            ))}
          </div>
        </Card>

        <Card className="rounded-2xl p-5 glass">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">Aktivitas terbaru</h2>
            <Button asChild variant="ghost" size="sm" className="rounded-lg">
              <Link href="/x9k2-dashboard/activity-log">Lihat semua</Link>
            </Button>
          </div>
          <div className="space-y-3">
            {recentActivity.length === 0 && <p className="text-sm text-muted-foreground">Belum ada aktivitas</p>}
            {recentActivity.map((a) => (
              <div key={a.id} className="flex items-start gap-3 p-3 rounded-xl">
                <div className="size-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  {a.action.startsWith("LOGIN") && a.action !== "LOGIN_FAILED" ? <CheckCircle2 className="size-4 text-green-500" /> : <Clock className="size-4 text-primary" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm">
                    <span className="font-medium">{a.user?.name || "Sistem"}</span>{" "}
                    <span className="text-muted-foreground">{activityLabel(a)}</span>
                  </p>
                  {a.detail && <p className="text-xs text-muted-foreground truncate">{a.detail}</p>}
                  <p className="text-xs text-muted-foreground mt-0.5"><RelativeTime date={a.createdAt} /></p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function activityLabel({ action, entity }: RecentActivity) {
  if (action === "LOGIN" || action === "LOGIN_SUCCESS") return "masuk ke Studio";
  if (action === "LOGIN_FAILED") return "gagal masuk";
  if (action === "LOGOUT") return "keluar dari Studio";
  const verbs: Record<string, string> = {
    CREATE: "menambahkan", UPDATE: "memperbarui", DELETE: "menghapus",
    REPLY: "membalas", UPLOAD: "mengunggah", DOWNLOAD: "mengunduh",
  };
  return [verbs[action] || action.toLowerCase().replaceAll("_", " "), entity].join(" ");
}

function StatCard({ icon: Icon, label, value, change, color }: { icon: LucideIcon; label: string; value: number; change?: number | null; color: string }) {
  return (
    <Card className="rounded-2xl p-5 glass relative overflow-hidden gap-1 h-full">
      <div className="flex items-start justify-between">
        <div className={`size-10 rounded-xl bg-primary/5 flex items-center justify-center ${color}`}>
          <Icon className="size-5" />
        </div>
        {change != null && (
          <Badge variant="secondary" title="Dibandingkan kemarin" className={change === 0 ? "" : change > 0 ? "text-green-600" : "text-red-600"}>
            <span className="sr-only">{change === 0 ? "Tetap" : change > 0 ? "Naik" : "Turun"} dibandingkan kemarin </span>
            {change > 0 && <ArrowUpRight className="size-3 mr-0.5" />}
            {change < 0 && <ArrowDownRight className="size-3 mr-0.5" />}
            {Math.abs(change)}%
          </Badge>
        )}
      </div>
      <div className="text-3xl font-bold mt-1.5 tabular-nums">{formatNumber(value)}</div>
      <p className="text-xs sm:text-sm text-muted-foreground">{label}</p>
    </Card>
  );
}
