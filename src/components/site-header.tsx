"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, Moon, Search, Sun, X } from "lucide-react";
import { ScrollToTop } from "@/components/scroll-to-top";
import { useTheme } from "next-themes";

const primary = [
  ["/", "Beranda"], ["/about", "Tentang"], ["/portfolio", "Karya"],
  ["/services", "Layanan"], ["/blog", "Blog"],
];
const more = [
  ["/gallery", "Galeri"], ["/skills", "Keahlian"],
  ["/experience", "Pengalaman"], ["/education", "Pendidikan"],
  ["/certificates", "Sertifikat"], ["/testimonials", "Testimoni"],
  ["/financial-market", "Pasar keuangan"], ["/faq", "FAQ"],
];

export function SiteHeader({ marketEnabled }: { marketEnabled: boolean }) {
  const path = usePathname();
  const menu = useRef<HTMLDialogElement>(null);
  const popover = useRef<HTMLDivElement>(null);
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [compact, setCompact] = useState(false);
  const dark = resolvedTheme === "dark";
  const other = more.filter(([href]) => marketEnabled || href !== "/financial-market");
  const active = (href: string) => href === path || (href !== "/" && path.startsWith(href + "/"));

  useEffect(() => {
    setMounted(true);
    const marker = document.getElementById("site-start");
    const wide = window.matchMedia("(min-width: 1024px)");
    const close = () => {
      menu.current?.close();
      popover.current?.hidePopover?.();
    };
    wide.addEventListener("change", close);
    const observer = new IntersectionObserver(([entry]) => setCompact(!entry.isIntersecting));
    if (marker) observer.observe(marker);
    return () => {
      observer.disconnect();
      wide.removeEventListener("change", close);
    };
  }, []);

  const links = (items: string[][]) => items.map(([href, label]) => (
    <Link key={href} href={href} prefetch={false}
      aria-current={active(href) ? "page" : undefined}
      onClick={() => {
        popover.current?.hidePopover?.();
        menu.current?.close();
      }}>
      {label}
    </Link>
  ));

  return (
    <>
      <span id="site-start" aria-hidden />
      <header className="portfolio-header" data-compact={compact}>
        <div className="header-inner">
          <Link href="/" prefetch={false} className="wordmark" aria-label="Ihsan — Beranda">ihsan<span>.</span></Link>
          <nav className="nav-capsule" aria-label="Menu utama">
            {links(primary)}
            <button type="button" popoverTarget="nav-more-menu" data-active={other.some(([href]) => active(href))}>
              Lainnya <ChevronDown size={14} />
            </button>
            <div id="nav-more-menu" popover="auto" ref={popover}>
              {links(other)}
            </div>
          </nav>
          <div className="header-actions">
            <ScrollToTop />
            <Link href="/search" prefetch={false} className="header-search" aria-label="Cari di seluruh situs"><Search /></Link>
            <button type="button" onClick={() => setTheme(dark ? "light" : "dark")}
              aria-label={!mounted ? "Ganti tema" : dark ? "Gunakan mode terang" : "Gunakan mode gelap"}
              aria-pressed={mounted ? dark : undefined}>
              <Moon className="dark:hidden" /><Sun className="hidden dark:block" />
            </button>
            <Link href="/contact" prefetch={false} className="contact-link">Hubungi ↗</Link>
            <button type="button" className="menu-launch" aria-label="Buka menu navigasi"
              aria-haspopup="dialog" onClick={() => menu.current?.showModal()}><Menu /></button>
          </div>
        </div>
      </header>
      <dialog className="mobile-menu" aria-labelledby="menu-title" ref={menu}
        onClick={e => { if (e.target === menu.current) menu.current.close(); }}>
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 id="menu-title" className="font-bold text-xl">Menu</h2>
            <button type="button" className="size-11 grid place-items-center rounded-full bg-muted" onClick={() => menu.current?.close()} aria-label="Tutup menu"><X size={20} /></button>
          </div>
          <nav aria-label="Semua halaman">
            <Link href="/search" prefetch={false} onClick={() => menu.current?.close()}><Search size={17} /> Cari di situs</Link>
            {links(primary)}
            <hr className="my-2" />
            {links(other)}
            {links([["/contact", "Hubungi aku ↗"]])}
          </nav>
        </div>
      </dialog>
    </>
  );
}
