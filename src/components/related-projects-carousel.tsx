"use client";

import { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Briefcase } from "lucide-react";
import { OptimizedImage } from "@/components/optimized-image";

interface RelatedProject {
  id: string;
  title: string;
  slug: string;
  thumbnail: string | null;
  banner: string | null;
  images: { url: string }[];
}

export function RelatedProjectsCarousel({ projects }: { projects: RelatedProject[] }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 10);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 10);
  };

  useEffect(() => {
    checkScroll();
    const el = scrollRef.current;
    if (!el) return;
    // MODERN WEB (2026-12-03): ResizeObserver menggantikan window resize
    // listener (event-driven per elemen). Scroll listener dipertahankan
    // passive — update state panah adalah "lightweight visual update" yang
    // memang pantas di event scroll; work berat baru yang wajib pindah ke
    // `scrollend` (guide: performance/defer-work-until-scroll-ends.md).
    const ro = new ResizeObserver(checkScroll);
    ro.observe(el);
    el.addEventListener("scroll", checkScroll, { passive: true });
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", checkScroll);
    };
  }, []);

  const scroll = (dir: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const amount = (el.firstElementChild?.clientWidth ?? el.clientWidth) + 16;
    el.scrollBy({ left: dir === "left" ? -amount : amount, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };

  if (projects.length === 0) return null;

  return (
    <section className="related-section">
      <div className="flex justify-between items-center gap-3 mb-5">
        <h2>Karya terkait</h2>
        {(canScrollLeft || canScrollRight) && (
          <div className="flex gap-2">
            <button type="button" className="carousel-button" onClick={() => scroll("left")} disabled={!canScrollLeft} aria-label="Geser ke kiri">
              <ChevronLeft size={19} />
            </button>
            <button type="button" className="carousel-button" onClick={() => scroll("right")} disabled={!canScrollRight} aria-label="Geser ke kanan">
              <ChevronRight size={19} />
            </button>
          </div>
        )}
      </div>
      <div ref={scrollRef} className="related-track">
        {projects.map(p => {
          const thumb = p.thumbnail || p.banner || p.images[0]?.url;
          return (
            <Link href={`/portfolio/${p.slug}`} prefetch={false} key={p.id} className="group">
              <div className="work-cover">
                {thumb ? <OptimizedImage src={thumb} alt="" sizes="(max-width: 800px) 76vw, 390px" className="object-cover transition-transform duration-300 group-hover:scale-[1.03]" /> : <Briefcase size={38} />}
              </div>
              <h3 className="font-bold mt-3 group-hover:text-primary">{p.title}</h3>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
