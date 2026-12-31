"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useTheme } from "next-themes";
import { Sun, Moon } from "lucide-react";
import { MotionConfig } from "framer-motion";
import {
  LayoutDashboard, Briefcase, FileText, Image, Award, Clock, GraduationCap,
  Code2, Settings, Star, HelpCircle, Mail, Users, FolderOpen, Search, Globe,
  TrendingUp, Activity, Database, ShieldCheck, LogOut, Menu, Bell,
  ChevronDown, ExternalLink, MailCheck, MessageSquare, Tag, FolderTree
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { toast } from "sonner";

interface SessionUser {
  id: string;
  email: string;
  name: string | null;
  role: string;
  image: string | null;
}

const NAV_GROUPS = [
  {
    label: "Ringkasan",
    items: [
      { label: "Dasbor", href: "/x9k2-dashboard", icon: LayoutDashboard },
      { label: "Analitik", href: "/x9k2-dashboard/analytics", icon: Activity },
      { label: "Kunjungan", href: "/x9k2-dashboard/visitors", icon: Globe },
    ],
  },
  {
    label: "Konten",
    items: [
      { label: "Portofolio", href: "/x9k2-dashboard/portfolio", icon: Briefcase },
      { label: "Blog", href: "/x9k2-dashboard/blog", icon: FileText },
      { label: "Komentar", href: "/x9k2-dashboard/comments", icon: MessageSquare, badge: "pending" },
      { label: "Galeri", href: "/x9k2-dashboard/gallery", icon: Image },
      { label: "Sertifikat", href: "/x9k2-dashboard/certificates", icon: Award },
      { label: "Testimoni", href: "/x9k2-dashboard/testimonials", icon: Star },
      { label: "FAQ", href: "/x9k2-dashboard/faq", icon: HelpCircle },
      { label: "Tags", href: "/x9k2-dashboard/tags", icon: Tag },
      { label: "Kategori", href: "/x9k2-dashboard/categories", icon: FolderTree },
    ],
  },
  {
    label: "Profil",
    items: [
      { label: "Pengalaman", href: "/x9k2-dashboard/experience", icon: Clock },
      { label: "Pendidikan", href: "/x9k2-dashboard/education", icon: GraduationCap },
      { label: "Keahlian", href: "/x9k2-dashboard/skills", icon: Code2 },
      { label: "Layanan", href: "/x9k2-dashboard/services", icon: Settings },
    ],
  },
  {
    label: "Keuangan",
    items: [
      { label: "Pasar", href: "/x9k2-dashboard/market", icon: TrendingUp },
    ],
  },
  {
    label: "Sistem",
    items: [
      { label: "Pesan", href: "/x9k2-dashboard/messages", icon: Mail, badge: "unread" },
      { label: "Buletin", href: "/x9k2-dashboard/newsletter", icon: MailCheck },
      { label: "Pustaka media", href: "/x9k2-dashboard/media", icon: FolderOpen },
      { label: "Pengguna", href: "/x9k2-dashboard/users", icon: Users },
      { label: "Pengaturan", href: "/x9k2-dashboard/settings", icon: Settings },
      { label: "SEO", href: "/x9k2-dashboard/seo", icon: Search },
      { label: "Log aktivitas", href: "/x9k2-dashboard/activity-log", icon: Database },
      { label: "Cadangan", href: "/x9k2-dashboard/backup", icon: ShieldCheck },
    ],
  },
];

// CLEANUP 2026-12-03: alias Globe yang render ikon Search dihapus —
// ikon Globe asli dari lucide-react kini di-import langsung.

interface SidebarContentProps {
  pathname: string;
  unreadCount: number;
  pendingComments: number;
  onNavigate: () => void;
}

function SidebarContent({ pathname, unreadCount, pendingComments, onNavigate }: SidebarContentProps) {
  return (
    <div className="studio-sidebar flex flex-col h-full">
      <div className="p-5 border-b">
        <Link href="/x9k2-dashboard" prefetch={false} onClick={onNavigate} className="flex items-center gap-2.5">
          <span className="wordmark">ihsan<span>.</span></span>
          <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold">Studio</span>
        </Link>
      </div>

      <nav aria-label="Menu studio" className="flex-1 overflow-y-auto p-3 space-y-5 no-scrollbar">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const active = item.href === "/x9k2-dashboard" ? pathname === "/x9k2-dashboard" : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    prefetch={false}
                    aria-current={active ? "page" : undefined}
                    onClick={onNavigate}
                    className={cn(
                      "flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors relative",
                      active
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:text-foreground hover:bg-accent"
                    )}
                  >
                    {active && (
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-1 rounded-r-full bg-primary" />
                    )}
                    <item.icon className="size-4 shrink-0" />
                    <span className="flex-1">{item.label}</span>
                    {item.badge === "unread" && unreadCount > 0 && (
                      <Badge className="bg-red-500/15 text-red-500 border-0 px-1.5 py-0 text-[10px]">
                        {unreadCount}
                      </Badge>
                    )}
                    {item.badge === "pending" && pendingComments > 0 && (
                      <Badge className="bg-amber-500/15 text-amber-600 border-0 px-1.5 py-0 text-[10px]">
                        {pendingComments}
                      </Badge>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-3 border-t">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
        >
          <ExternalLink className="size-4" />
          Lihat situs
        </Link>
      </div>
    </div>
  );
}

export function AdminShell({ children, user }: { children: React.ReactNode; user: SessionUser }) {
  const { resolvedTheme, setTheme } = useTheme();
  const pathname = usePathname();
  const menuButton = useRef<HTMLButtonElement>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [pendingComments, setPendingComments] = useState(0);

  const isLogin = pathname === "/x9k2-dashboard/login";

  useEffect(() => {
    if (isLogin) return;
    let controller: AbortController | undefined;
    async function loadCounts() {
      controller?.abort();
      controller = new AbortController();
      const { signal } = controller;
      try {
        const response = await fetch("/api/admin/inbox-counts", { signal });
        if (!response.ok) return;
        const counts = await response.json();
        if (!signal.aborted) {
          setUnreadCount(counts.unread);
          setPendingComments(counts.pending);
        }
      } catch {
        // Keep the last known counts if the request is interrupted.
      }
    }
    void loadCounts();
    window.addEventListener("studio:inbox", loadCounts);
    return () => {
      controller?.abort();
      window.removeEventListener("studio:inbox", loadCounts);
    };
  }, [pathname, isLogin]);

  if (isLogin) return children;

  const logout = async () => {
    try {
      const response = await fetch("/api/auth/login", { method: "DELETE" });
      if (!response.ok) throw new Error();
      window.location.replace("/x9k2-dashboard/login");
    } catch {
      toast.error("Belum berhasil keluar. Coba lagi.");
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="admin-shell min-h-screen bg-background">
        <a href="#studio-main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-card focus:p-3">Langsung ke konten studio</a>
        <aside className="fixed inset-y-0 left-0 z-40 w-64 border-r bg-card/50 backdrop-blur-xl hidden lg:block">
          <SidebarContent pathname={pathname} unreadCount={unreadCount} pendingComments={pendingComments} onNavigate={() => setMobileOpen(false)} />
        </aside>

        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetContent side="left" className="w-72 p-0" aria-describedby={undefined}
            onCloseAutoFocus={event => {
              event.preventDefault();
              menuButton.current?.focus({ preventScroll: true });
            }}>
            <SheetTitle className="sr-only">Navigasi studio</SheetTitle>
            <SidebarContent pathname={pathname} unreadCount={unreadCount} pendingComments={pendingComments} onNavigate={() => setMobileOpen(false)} />
          </SheetContent>
        </Sheet>

        <div className="lg:pl-64">
          <header className="sticky top-0 z-30 h-16 border-b bg-background/80 backdrop-blur-xl">
            <div className="h-full flex items-center justify-between gap-2 px-2 sm:px-6">
              <div className="flex min-w-0 items-center gap-1 sm:gap-3">
                <Button
                  variant="ghost"
                  size="icon"
                  ref={menuButton} aria-expanded={mobileOpen} aria-haspopup="dialog"
                  aria-label="Buka menu studio" className="lg:hidden size-11"
                  onClick={() => setMobileOpen(true)}
                >
                  <Menu className="size-5" />
                </Button>
                <div className="flex items-center min-w-0 gap-1.5 text-sm text-muted-foreground">
                  <span className="hidden sm:inline">Studio /</span>
                  <span className="text-foreground font-medium truncate">
                    {NAV_GROUPS.flatMap(group => group.items).find(item => item.href === pathname)?.label ?? "Dasbor"}
                  </span>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1 sm:gap-2">
                <Button variant="outline" size="icon" aria-label="Ganti tema" title="Ganti tema" onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>
                  <Moon className="dark:hidden" /><Sun className="hidden dark:block" />
                </Button>
                <Button asChild variant="ghost" size="icon" className="size-9 relative">
                  <Link href="/x9k2-dashboard/messages" aria-label={unreadCount ? `Buka pesan, ${unreadCount} belum dibaca` : "Buka pesan"}>
                    <Bell className="size-4" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-red-500" />
                    )}
                  </Link>
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="flex min-h-10 min-w-10 items-center justify-center gap-2 px-2 py-1.5 rounded-lg hover:bg-accent transition-colors">
                      <span className="sr-only">Menu akun </span>
                      <Avatar aria-hidden="true" className="size-8">
                        <AvatarFallback className="bg-primary/15 text-primary text-xs">
                          {user.name?.charAt(0) || "A"}
                        </AvatarFallback>
                      </Avatar>
                      <div className="sr-only sm:not-sr-only sm:flex flex-col items-start leading-none">
                        <span className="max-w-36 truncate text-sm font-medium">{user.name}</span>
                        <span className="text-[10px] text-muted-foreground">{user.role}</span>
                      </div>
                      <ChevronDown className="hidden size-3.5 text-muted-foreground sm:block" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel>
                      <div className="flex flex-col [overflow-wrap:anywhere]">
                        <span>{user.name}</span>
                        <span className="text-xs text-muted-foreground font-normal">{user.email}</span>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href="/x9k2-dashboard/settings"><Settings className="size-4 mr-2" /> Pengaturan</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/" target="_blank"><ExternalLink className="size-4 mr-2" /> Lihat situs</Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={logout} className="text-destructive focus:text-destructive">
                      <LogOut className="size-4 mr-2" /> Keluar
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </header>

          <main id="studio-main" tabIndex={-1} className="p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto">
            {children}
          </main>
        </div>
      </div>
    </MotionConfig>
  );
}
