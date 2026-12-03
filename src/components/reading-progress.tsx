"use client";

import { useEffect, useRef } from "react";

/**
 * Reading progress bar — modern-web-guidance:
 * ui-atoms/scroll-progress-indicator.md
 *
 * CSS-first: di browser yang mendukung CSS scroll-driven animations
 * (Chrome/Edge 115+), bar di-drive 100% oleh CSS `animation-timeline:
 * scroll(root block)` (lihat .reading-progress-bar di globals.css) —
 * komponen TIDAK memasang listener apa pun. Browser tanpa dukungan
 * (Safari/Firefox) jatuh ke fallback scroll listener di bawah.
 *
 * Bar bersifat informatif (fill scaleX, bukan gerakan dekoratif), jadi
 * sengaja tidak dibungkus prefers-reduced-motion.
 */
export function ReadingProgress({ targetSelector = "article" }: { targetSelector?: string }) {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Browser modern: CSS yang meng-handle — tanpa JS.
    if (CSS.supports("animation-timeline: scroll()")) return;

    // Fallback: scroll listener lama (langsung tulis style, tanpa
    // setState per-event — tidak ada re-render React saat scroll).
    const bar = barRef.current;
    if (!bar) return;
    const target = document.querySelector(targetSelector);
    if (!target) return;
    const onScroll = () => {
      const rect = target.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const scrolled = Math.min(Math.max(-rect.top, 0), total);
      const p = total > 0 ? Math.min(Math.max(scrolled / total, 0), 1) : 0;
      bar.style.transform = `scaleX(${p})`;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [targetSelector]);

  return (
    <div
      className="fixed top-0 left-0 right-0 z-[60] h-1 pointer-events-none"
      aria-hidden="true"
    >
      {/* scaleX(0) default — di browser yang mendukung, CSS animation
          (grow-progress) meng-override inline style ini; di fallback,
          JS yang menulis ulang. Mencegah bar full-width berkedip. */}
      <div ref={barRef} className="h-full bg-primary" style={{ transform: "scaleX(0)" }} />
    </div>
  );
}
