"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

const pages = [
  ["/about", "Profil"], ["/experience", "Pengalaman"], ["/education", "Pendidikan"],
  ["/skills", "Keahlian"], ["/certificates", "Sertifikat"],
];

export function ProfileNav({ active }: { active: string }) {
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    const row = nav.current;
    const tab = row?.querySelector<HTMLElement>("[aria-current]");
    if (row && tab && row.scrollWidth > row.clientWidth) {
      row.scrollLeft = tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2;
    }
  }, [active]);

  return (
    <nav ref={nav} aria-label="Profil dan perjalanan" className="profile-nav">
      {pages.map(([path, label]) => (
        <Link key={path} href={path} prefetch={false} aria-current={path === active ? "page" : undefined}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
