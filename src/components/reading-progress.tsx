"use client";

import { useEffect, useRef } from "react";

export function ReadingProgress() {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const indicator = bar.current;
    const article = indicator?.closest("article");
    const content = article?.querySelector(".prose-content");
    if (!indicator || !article || !content) return;

    // Finish at the last line of the article, before comments and recommendations.
    // Measure layout only when content reflows. Scrolling updates one transform.
    let end = 1;
    let frame = 0;
    function draw() {
      frame = 0;
      const ratio = Math.min(1, Math.max(0, window.scrollY / end));
      if (bar.current) bar.current.style.transform = "scaleX(" + ratio + ")";
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    const measure = () => {
      const dock = document.querySelector(".mobile-dock");
      const bottom = dock?.getBoundingClientRect();
      const visibleHeight = bottom?.height ? bottom.top : window.innerHeight;
      end = Math.max(1, content.getBoundingClientRect().bottom + window.scrollY - visibleHeight + 16);
      schedule();
    };

    const observer = new ResizeObserver(measure);
    observer.observe(article);
    observer.observe(content);
    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", measure);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="fixed inset-x-0 top-0 z-[60] h-[3px] pointer-events-none" aria-hidden="true">
      <div ref={bar} className="reading-progress-bar h-full bg-primary origin-left" style={{ transform: "scaleX(0)" }} />
    </div>
  );
}
