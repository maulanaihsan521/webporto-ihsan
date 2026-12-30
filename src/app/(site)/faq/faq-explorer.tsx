"use client";

import { useState } from "react";
import { ChevronDown, Search } from "lucide-react";

export type FaqItem = {
  id: string;
  question: string;
  answer: string;
  category: string | null;
};

export function FaqExplorer({ items }: { items: FaqItem[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const categories = Array.from(new Set(items.map(f => f.category?.trim() || "Lainnya")));
  const term = query.trim().toLowerCase();
  const matches = items.filter(f => {
    const name = f.category?.trim() || "Lainnya";
    return (!category || category === name)
      && (!term || [f.question, f.answer, name].some(value => value.toLowerCase().includes(term)));
  });

  return (
    <div className="faq-explorer">
      <div className="faq-tools">
        <label className="catalog-search">
          <Search size={18} />
          <input aria-label="Cari FAQ" type="search" value={query} placeholder="Cari pertanyaan atau jawaban"
            onChange={event => setQuery(event.target.value)} />
        </label>
        {categories.length > 1 && (
          <div className="topic-chips" role="group" aria-label="Kategori pertanyaan">
            {["", ...categories].map(name => (
              <button type="button" key={name} aria-pressed={name === category}
                onClick={() => setCategory(name)}>{name || "Semua"}</button>
            ))}
          </div>
        )}
        <div className="result-summary">
          <span role="status">{matches.length} dari {items.length} pertanyaan</span>
          {(category || query) && (
            <button type="button" className="text-link" onClick={() => { setCategory(""); setQuery(""); }}>Hapus filter</button>
          )}
        </div>
      </div>
      <div>
        {categories.map((name, i) => {
          const group = matches.filter(f => (f.category?.trim() || "Lainnya") === name);
          if (!group.length) return null;
          return (
            <section className="faq-group" key={name} id={`faq-cat-${name.replace(/\s+/g, "-").toLowerCase()}`}>
              <h2>{name}</h2>
              {group.map(f => (
                <details key={f.id} name={`faq-${i}`} className="faq-item">
                  <summary className="faq-summary">
                    {f.question}
                    <ChevronDown className="faq-chevron size-5 shrink-0 text-muted-foreground" />
                  </summary>
                  <p>{f.answer}</p>
                </details>
              ))}
            </section>
          );
        })}
        {!matches.length && <p>Coba kata kunci lain atau pilih semua kategori.</p>}
      </div>
    </div>
  );
}
