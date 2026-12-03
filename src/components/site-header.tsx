"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
  SheetHeader,
} from "@/components/ui/sheet";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";

const NAV_ALL = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Portfolio", href: "/portfolio" },
  { label: "Skills", href: "/skills" },
  { label: "Market", href: "/financial-market" },
  { label: "Blog", href: "/blog" },
  { label: "Gallery", href: "/gallery" },
  { label: "Certificates", href: "/certificates" },
  { label: "Experience", href: "/experience" },
  { label: "Contact", href: "/contact" },
];

export function SiteHeader({ marketEnabled = true }: { marketEnabled?: boolean }) {
  // Market disembunyikan dari nav saat fitur market di-off (settings admin)
  const NAV = marketEnabled
    ? NAV_ALL
    : NAV_ALL.filter((item) => item.href !== "/financial-market");

  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  // MODERN WEB (2026-12-03, modern-web-guidance: ui-components/dialog.md
  // Rule 3 — menu → popover attribute): dropdown "More" pakai native
  // popover="auto" — light-dismiss (klik luar) & Escape ditangani browser,
  // panel di top layer (tidak ke-clip overflow). Tanpa state & handler JS.
  const moreMenuRef = useRef<HTMLDivElement>(null);
  // THEME FIX: pakai resolvedTheme (bukan theme). defaultTheme="system" →
  // theme bisa bernilai "system" sehingga ikon & toggle logic SALAH
  // (OS dark tapi ikon menunjukkan Moon, klik pertama tidak mengubah apa pun).
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    // MODERN WEB: sentinel + IntersectionObserver (event-driven) menggantikan
    // scroll listener per-frame. Sentinel 1px di 20px dari atas dokumen —
    // tidak intersect = header dalam keadaan "scrolled" (mengecil + glass).
    const sentinel = document.createElement("div");
    sentinel.style.cssText =
      "position:absolute;top:20px;left:0;width:1px;height:1px;pointer-events:none;";
    document.body.prepend(sentinel);
    const io = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting));
    io.observe(sentinel);
    return () => {
      io.disconnect();
      sentinel.remove();
    };
  }, []);

  return (
    <>
      <header
        className={cn(
          "fixed top-0 inset-x-0 z-50 transition-all duration-300",
          scrolled ? "py-2" : "py-4"
        )}
      >
        <div className="section-pad">
          <div
            className={cn(
              "mx-auto max-w-7xl flex items-center justify-between gap-4 rounded-2xl px-4 sm:px-6 transition-all duration-300",
              scrolled
                ? "glass-strong shadow-lg h-14"
                : "bg-transparent h-16"
            )}
          >
            <Link href="/" className="flex items-center gap-2 group shrink-0">
              {/* PERF: WebP 128px (3.5KB) — sebelumnya PNG 1024px (300KB) tampil di 36px */}
              <img
                src="/logo-infinity.webp"
                alt="Logo Maulana Ihsan"
                width={36}
                height={36}
                className="size-9 object-contain invert dark:invert-0 group-hover:scale-110 transition-transform"
              />
              <div className="flex flex-col leading-none">
                <span className="font-bold text-sm tracking-tight">Maulana Ihsan</span>
                <span className="text-[10px] text-muted-foreground font-medium hidden xs:inline">Digital Marketing · Finance</span>
              </div>
            </Link>

            <nav className="hidden lg:flex items-center gap-0.5">
              {NAV.slice(0, 8).map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative px-3 py-2 text-sm font-medium rounded-lg transition-colors",
                      active
                        ? "text-primary"
                        : "text-foreground/70 hover:text-foreground"
                    )}
                  >
                    {item.label}
                    {active && (
                      <motion.span
                        layoutId="nav-active"
                        className="absolute inset-0 -z-10 rounded-lg bg-primary/10"
                        transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                      />
                    )}
                  </Link>
                );
              })}
              <div className="relative">
                {/* MODERN WEB: popovertarget → native popover (lihat
                    .popover-menu di globals.css utk posisi & animasi
                    @starting-style). aria-expanded diekspos native oleh
                    popovertarget button. */}
                <button
                  type="button"
                  popoverTarget="nav-more-menu"
                  className="px-3 py-2 text-sm font-medium text-foreground/70 hover:text-foreground rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  More
                </button>
                <div
                  ref={moreMenuRef}
                  id="nav-more-menu"
                  popover="auto"
                  className="popover-menu glass-strong rounded-xl p-1 shadow-xl"
                >
                  {NAV.slice(8).map((item) => {
                    const active = pathname.startsWith(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => moreMenuRef.current?.hidePopover()}
                        className={cn(
                          "block px-3 py-2 text-sm rounded-lg",
                          active ? "bg-primary/10 text-primary" : "hover:bg-accent"
                        )}
                      >
                        {item.label}
                      </Link>
                    );
                  })}
                </div>
              </div>
            </nav>

            <div className="flex items-center gap-1.5">
              {/* LAYOUT FIX (modern-web-guidance review): tombol theme
                  dirender SELALU — sebelum hydrate pakai ikon netral — supaya
                  header tidak shift saat ikon muncul (sebelumnya gated di
                  belakang `mounted`). Ikon sun/moon berganti setelah mount. */}
              <Button
                variant="ghost"
                size="icon"
                // A11Y: visual tetap size-9, hit area diperluas via after pseudo
                // (36px → 48px ≥ 44px WCAG 2.5.5) tanpa menggeser layout header.
                className="size-9 rounded-lg relative after:absolute after:-inset-1.5 after:content-['']"
                onClick={() => {
                  if (!mounted) return;
                  setTheme(isDark ? "light" : "dark");
                }}
                aria-label={
                  mounted
                    ? isDark
                      ? "Switch to light mode"
                      : "Switch to dark mode"
                    : "Ganti tema"
                }
                aria-pressed={mounted ? isDark : undefined}
              >
                {!mounted ? (
                  <Moon className="size-4 opacity-50" />
                ) : (
                  <AnimatePresence mode="wait" initial={false}>
                    {isDark ? (
                      <motion.span key="sun" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
                        <Sun className="size-4" />
                      </motion.span>
                    ) : (
                      <motion.span key="moon" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }}>
                        <Moon className="size-4" />
                      </motion.span>
                    )}
                  </AnimatePresence>
                )}
              </Button>
              <Button asChild size="sm" className="hidden sm:inline-flex rounded-lg">
                <Link href="/contact">Hire Me</Link>
              </Button>

              <Sheet open={open} onOpenChange={setOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="lg:hidden size-9 rounded-lg relative after:absolute after:-inset-1.5 after:content-['']" aria-label="Buka menu navigasi" suppressHydrationWarning>
                    <Menu className="size-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-[85vw] max-w-sm p-0">
                  <SheetHeader>
                    <VisuallyHidden>
                      <SheetTitle>Navigation Menu</SheetTitle>
                    </VisuallyHidden>
                  </SheetHeader>
                  <div className="flex items-center justify-between p-5 border-b">
                    <span className="font-bold">Menu</span>
                    <Button variant="ghost" size="icon" className="size-8 relative after:absolute after:-inset-2 after:content-['']" onClick={() => setOpen(false)} aria-label="Tutup menu">
                      <X className="size-4" />
                    </Button>
                  </div>
                  <nav className="flex flex-col p-3 gap-0.5 overflow-y-auto h-[calc(100vh-80px)]">
                    {NAV.map((item) => {
                      const active =
                        item.href === "/"
                          ? pathname === "/"
                          : pathname.startsWith(item.href);
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setOpen(false)}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "px-4 py-3 rounded-xl text-sm font-medium transition-colors",
                            active
                              ? "bg-primary/10 text-primary"
                              : "hover:bg-accent"
                          )}
                        >
                          {item.label}
                        </Link>
                      );
                    })}
                    <div className="h-px bg-border my-3" />
                    <Link
                      href="/testimonials"
                      onClick={() => setOpen(false)}
                      className="px-4 py-3 rounded-xl text-sm font-medium hover:bg-accent"
                    >
                      Testimonials
                    </Link>
                    <Link
                      href="/faq"
                      onClick={() => setOpen(false)}
                      className="px-4 py-3 rounded-xl text-sm font-medium hover:bg-accent"
                    >
                      FAQ
                    </Link>
                    <Button asChild className="mt-3 rounded-xl">
                      <Link href="/contact" onClick={() => setOpen(false)}>Hire Me</Link>
                    </Button>
                  </nav>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
