"use client";

import { useMemo, useState } from "react";
import { ChevronDown, Search, Star } from "lucide-react";

export type SkillItem = {
  id: string;
  name: string;
  category: string;
  percentage: number;
  level: string;
  description: string | null;
  featured: boolean;
};

const levels: Record<string, string> = {
  BEGINNER: "Dasar", INTERMEDIATE: "Menengah", ADVANCED: "Mahir", EXPERT: "Ahli",
};

export function SkillFilter({ skills }: { skills: SkillItem[] }) {
  const [category, setCategory] = useState("");
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const categories = useMemo(() => Array.from(new Set(skills.map(s => s.category))), [skills]);
  const matches = skills.filter(s =>
    (!category || s.category === category) &&
    (!q || [s.name, s.category, s.description, levels[s.level]].some(field => field?.toLowerCase().includes(q))),
  );

  return (
    <div>
      <div className="filter-row">
        <label className="catalog-search">
          <Search size={18} aria-hidden />
          <input type="search" value={query} onChange={e => setQuery(e.target.value)}
            aria-label="Cari keahlian atau alat" placeholder="Cari keahlian atau alat" />
        </label>
        <select className="filter-select" aria-label="Kategori keahlian" value={category} onChange={e => setCategory(e.target.value)}>
          <option value="">Semua kategori</option>
          {categories.map(c => <option key={c}>{c}</option>)}
        </select>
        {(category || query) && (
          <button type="button" className="text-link text-sm" onClick={() => { setQuery(""); setCategory(""); }}>Hapus filter</button>
        )}
      </div>
      <p role="status" className="my-5 text-sm text-muted-foreground">
        {matches.length ? `${matches.length} dari ${skills.length} keahlian dan alat` : "Belum ada yang cocok. Coba kata lain atau hapus filter."}
      </p>
      <div className="skill-groups">
        {categories.map(c => {
          const entries = matches.filter(s => s.category === c);
          if (!entries.length) return null;
          const average = Math.round(entries.reduce((total, s) => total + s.percentage, 0) / entries.length);
          return (
            <details key={JSON.stringify([c, category, q])} className="skill-group" open={!!(q || category)}>
              <summary>
                <span>
                  <strong>{c}</strong>
                  <span className="text-sm text-muted-foreground">{entries.map(s => s.name).join(" · ")}</span>
                </span>
                <ChevronDown size={20} className="shrink-0" />
              </summary>
              <ul>
                {entries.map(s => (
                  <li key={s.id}>
                    <div className="flex justify-between gap-3 items-center">
                      <h3 className="font-semibold">{s.name}
                        {s.featured && <Star className="inline size-4 ml-1.5 text-primary" aria-label="Unggulan" />}
                      </h3>
                      <span className="text-sm whitespace-nowrap">{levels[s.level] || s.level} · {s.percentage}%</span>
                    </div>
                    <div className="h-1.5 bg-muted rounded-full mt-2 overflow-hidden" aria-hidden>
                      <div className="h-full bg-primary rounded-full" style={{ width: Math.max(0, Math.min(100, s.percentage)) + "%" }} />
                    </div>
                    {s.description && <p className="mt-2 text-sm text-muted-foreground">{s.description}</p>}
                  </li>
                ))}
              </ul>
              {!q && entries.length > 1 && <p className="mt-2 text-sm text-muted-foreground">Rata-rata untuk bidang ini {average}%</p>}
            </details>
          );
        })}
      </div>
    </div>
  );
}
