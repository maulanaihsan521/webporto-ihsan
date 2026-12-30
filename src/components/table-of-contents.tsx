"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, List } from "lucide-react";

interface TocItem {
  id: string;
  text: string;
  level: number;
}

export function TableOfContents({ items }: { items: TocItem[] }) {
  const [activeId, setActiveId] = useState("");
  const container = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    if (items.length < 2) return;
    const wide = matchMedia("(min-width: 1024px)");
    const responsive = () => {
      if (container.current) container.current.open = wide.matches;
    };
    responsive();
    wide.addEventListener("change", responsive);
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) setActiveId(entry.target.id);
    }, { rootMargin: "-86px 0px -60% 0px" });
    items.forEach(item => {
      const heading = document.getElementById(item.id);
      if (heading) observer.observe(heading);
    });
    return () => {
      observer.disconnect();
      wide.removeEventListener("change", responsive);
    };
  }, [items]);

  if (items.length < 2) return null;
  return (
    <details className="toc" ref={container}>
      <summary><List size={18} />Daftar isi <ChevronDown size={18} className="ml-auto" /></summary>
      <nav aria-label="Daftar isi artikel">
        {items.map(item => (
          <a key={item.id} className={item.level === 3 ? "pl-5" : undefined}
            href={"#" + item.id} aria-current={activeId === item.id ? "location" : undefined}
            onClick={() => {
              if (container.current && !matchMedia("(min-width: 1024px)").matches) container.current.open = false;
            }}>
            {item.text}
          </a>
        ))}
      </nav>
    </details>
  );
}
