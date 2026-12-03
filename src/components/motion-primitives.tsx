"use client";

import { useEffect, useRef, useState } from "react";
import { useLayoutEffect } from "react";

// useLayoutEffect tidak berjalan di server (SSR) — React akan warning di
// console. Gunakan isomorf: layout effect hanya di client.
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function SectionReveal({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  // A11Y/SEO FIX (2026-12-03): sebelumnya opacity:0 di-render langsung dari
  // SSR — tanpa JavaScript seluruh konten section TIDAK TERLIHAT (crawler
  // tanpa JS & user dengan JS gagal hanya melihat halaman kosong).
  //
  // Sekarang: SSR selalu merender konten TERLIHAT (hidden=false default).
  // Setelah hydrate (pre-paint), elemen di bawah viewport disembunyikan lalu
  // dianimasikan masuk saat discroll — animasi tetap sama untuk user normal.
  // prefers-reduced-motion: tanpa animasi, konten langsung tampil.
  const [hidden, setHidden] = useState(false);
  const [visible, setVisible] = useState(false);

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    // MODERN WEB (2026-12-03, modern-web-guidance:
    // ui-behaviors/scroll-entry-exit-effects.md): browser dengan CSS
    // scroll-driven animations → reveal di-drive CSS `animation-timeline:
    // view()` via kelas .section-reveal-css (globals.css) — tanpa
    // observer/listener JS. Kelas ditambahkan pre-paint (layout effect),
    // jadi tanpa flash; reduced-motion ditangani @media di CSS-nya.
    if (
      delay === 0 &&
      CSS.supports("(animation-timeline: view()) and (animation-range: entry)")
    ) {
      el.classList.add("section-reveal-css");
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return; // tidak pernah disembunyikan — langsung tampil statis
    }

    const rect = el.getBoundingClientRect();
    const inView =
      rect.top < window.innerHeight + 100 && rect.bottom > -100;
    if (!inView) setHidden(true);

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px 100px 0px", threshold: 0 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [delay]);

  const concealed = hidden && !visible;

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: concealed ? 0 : 1,
        transform: concealed ? "translateY(20px)" : "translateY(0)",
        transition: `opacity 0.5s ease-out ${delay}s, transform 0.5s ease-out ${delay}s`,
      }}
    >
      {children}
    </div>
  );
}

export function Counter({
  to,
  suffix = "",
  prefix = "",
  className,
}: {
  to: number;
  duration?: number;
  suffix?: string;
  prefix?: string;
  className?: string;
}) {
  return (
    <span className={className}>
      {prefix}{to.toLocaleString("id-ID")}{suffix}
    </span>
  );
}
