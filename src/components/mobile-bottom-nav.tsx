"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, User, Briefcase, Image as ImageIcon, FileText } from "lucide-react";
import { cn } from "@/lib/utils";

// About menggantikan Contact (permintaan user) & diposisikan tepat di
// sebelah Home — Contact tetap tersedia di header desktop & menu lengkap.
const NAV_ITEMS = [
  { label: "Beranda", href: "/", icon: Home },
  { label: "Profil", href: "/about", icon: User },
  { label: "Karya", href: "/portfolio", icon: Briefcase },
  { label: "Galeri", href: "/gallery", icon: ImageIcon },
  { label: "Blog", href: "/blog", icon: FileText },
];

export function MobileBottomNav() {
  const pathname = usePathname();
  const dock = useRef<HTMLElement>(null);

  useEffect(() => {
    const nav = dock.current;
    if (!nav) return;
    let last = window.scrollY;
    const update = () => {
      const limit = document.documentElement.scrollHeight - window.innerHeight;
      const y = Math.max(0, Math.min(window.scrollY, limit));
      if (y > 64 && y < limit - 2 && Math.abs(y - last) < 9) return;
      nav.toggleAttribute("data-collapsed", y > 64 && y > last && y < limit - 2);
      last = y;
    };
    const mobile = window.matchMedia("(max-width: 1023px)");
    const sync = () => {
      last = window.scrollY;
      nav.removeAttribute("data-collapsed");
      if (mobile.matches) window.addEventListener("scroll", update, { passive: true });
      else window.removeEventListener("scroll", update);
    };
    sync();
    mobile.addEventListener("change", sync);
    return () => {
      mobile.removeEventListener("change", sync);
      window.removeEventListener("scroll", update);
      nav.removeAttribute("data-collapsed");
    };
  }, [pathname]);

  return (
    <nav
      ref={dock}
      className="mobile-dock fixed z-40 lg:hidden"
      aria-label="Navigasi utama"
    >
      <div className="flex items-center justify-around h-16 safe-area-inset-bottom">
        {NAV_ITEMS.map((item) => {
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href || pathname.startsWith(item.href + "/") ||
                (item.href === "/about" && /^\/(experience|skills|education|certificates)(\/|$)/.test(pathname));
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch={false}
              className={cn(
                "flex flex-col items-center justify-center gap-1 px-1 py-2 rounded-lg transition-colors flex-1 min-w-0",
                isActive
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon
                className={cn(
                  "size-5 transition-transform",
                  isActive && "scale-110"
                )}
              />
              <span className="text-[10px] font-medium leading-none">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
