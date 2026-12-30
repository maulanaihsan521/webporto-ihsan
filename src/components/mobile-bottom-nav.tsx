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
    if (!nav || pathname !== "/about") return;
    let last = window.scrollY;
    const update = () => {
      const y = Math.max(0, window.scrollY);
      if (y > 64 && Math.abs(y - last) < 9) return;
      nav.toggleAttribute("data-collapsed", y > 64 && y > last);
      last = y;
    };
    window.addEventListener("scroll", update, { passive: true });
    return () => {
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
              : pathname.startsWith(item.href);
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
