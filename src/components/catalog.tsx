import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, Search } from "lucide-react";

type Topic = { id: string; name: string };
const defaults = { query: "", category: "", topics: [] as string[], sort: "", page: 1 };
type Item = {
  id: string;
  title: string;
  featured: boolean;
  category: Topic | null;
  viewCount?: number;
  tags?: Topic[];
};
type Props<T extends Item> = {
  items: T[];
  categories: Topic[];
  tags?: Topic[];
  pageSize: number;
  name: string;
  search: string;
  className: string;
  indexText: (item: T) => (string | null | undefined)[];
  date: (item: T) => Date | string;
  children: (item: T, first: boolean, lead: boolean) => React.ReactNode;
};

// This module only runs under a client boundary. The parent supplies the typed card and search fields.
export function Catalog<T extends Item>({
  items, categories, tags, pageSize, name, search, className, indexText, date, children,
}: Props<T>) {
  const [filters, setFilters] = useState(defaults);
  const { query, category, topics, sort } = filters;
  const results = useRef<HTMLDivElement>(null);
  const q = query.trim().toLowerCase();
  const filtered = !!(q || category || topics.length || sort);
  const available = useMemo(() => categories.filter(c => items.some(i => i.category?.id === c.id)), [categories, items]);
  const hasFeatured = items.some(i => i.featured);
  const hasViews = items.some(i => i.viewCount != null);
  const topicList = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) for (const tag of item.tags ?? []) {
      counts.set(tag.id, (counts.get(tag.id) ?? 0) + 1);
    }
    return (tags ?? []).filter(t => counts.has(t.id))
      .map(t => ({ ...t, count: counts.get(t.id)! }))
      .sort((a, b) => b.count - a.count);
  }, [items, tags]);

  useEffect(() => {
    const readFilters = () => {
      const params = new URLSearchParams(location.search);
      const selected = new Set(params.getAll("tag"));
      const categoryId = params.get("category") ?? params.get("cat");
      const order = params.get("sort") ?? "";
      const page = Number(params.get("page"));
      const validOrder = order === "newest" || order === "oldest" ||
        (hasFeatured && order === "featured") || (hasViews && order === "popular");
      setFilters({
        category: available.find(c => c.id === categoryId)?.id ?? "",
        topics: topicList.filter(t => selected.has(t.id)).map(t => t.id),
        query: (params.get("q") ?? "").slice(0, 150),
        sort: validOrder ? order : "",
        page: Number.isSafeInteger(page) && page > 0 ? page : 1,
      });
    };
    readFilters();
    window.addEventListener("popstate", readFilters);
    return () => window.removeEventListener("popstate", readFilters);
  }, [available, topicList, hasFeatured, hasViews]);

  // Keep a shareable result set without adding a history entry for each keystroke.
  function update(patch: Partial<typeof defaults>) {
    const next = { ...filters, page: 1, ...patch };
    setFilters(next);
    const url = new URL(location.href);
    for (const key of ["cat", "category", "tag", "q", "sort", "page"]) url.searchParams.delete(key);
    if (next.category) url.searchParams.set("category", next.category);
    next.topics.forEach(id => url.searchParams.append("tag", id));
    if (next.query.trim()) url.searchParams.set("q", next.query.trim());
    if (next.sort) url.searchParams.set("sort", next.sort);
    if (next.page > 1) url.searchParams.set("page", String(next.page));
    if (url.href !== location.href) history.replaceState(null, "", url);
  }

  const matches = items.filter(item =>
    (!category || item.category?.id === category)
    && topics.every(id => item.tags?.some(t => t.id === id))
    && (!q || [item.title, item.category?.name, ...(item.tags ?? []).map(t => t.name), ...indexText(item)]
      .some(field => field?.toLowerCase().includes(q))),
  );
  matches.sort((a, b) => {
    const latest = +new Date(date(b)) - +new Date(date(a));
    switch (sort) {
      case "oldest": return -latest;
      case "featured": return Number(b.featured) - Number(a.featured) || latest;
      case "popular": return (b.viewCount ?? 0) - (a.viewCount ?? 0) || latest;
      default: return latest;
    }
  });
  // Pin one article once. An explicit sort always takes precedence.
  const lead = tags && !filtered ? matches.find(item => item.featured) : null;
  if (lead) matches.unshift(...matches.splice(matches.indexOf(lead), 1));

  const pages = Math.max(1, Math.ceil(matches.length / pageSize));
  const page = Math.min(pages, filters.page);
  const start = (page - 1) * pageSize;
  const displayed = matches.slice(start, start + pageSize);
  const toggleTopic = (id: string) => {
    update({ topics: topics.includes(id) ? topics.filter(t => t !== id) : [...topics, id] });
  };

  function goTo(next: number) {
    update({ page: next });
    requestAnimationFrame(() => {
      results.current?.focus({ preventScroll: true });
      results.current?.scrollIntoView({ block: "start" });
    });
  }

  if (!items.length) return <p>Belum ada {name} yang dipublikasikan.</p>;

  return (
    <>
      <div className="filter-row">
        <label className="catalog-search">
          <Search size={18} />
          <input type="search" aria-label={"Cari " + name} placeholder={search} value={query} maxLength={150}
            onChange={event => update({ query: event.target.value })} />
        </label>
        <select className="filter-select" value={sort} aria-label={"Urutkan " + name}
          onChange={event => update({ sort: event.target.value })}>
          <option value="">Urutan utama</option>
          <option value="newest">Terbaru</option>
          <option value="oldest">Terlama</option>
          {hasFeatured && <option value="featured">Unggulan</option>}
          {hasViews && <option value="popular">Terpopuler</option>}
        </select>
      </div>
      {available.length > 0 && (
        <div className="topic-chips" role="group" aria-label="Kategori">
          {[{ id: "", name: "Semua" }, ...available].map(c =>
            <button type="button" key={c.id} aria-pressed={c.id === category}
              onClick={() => update({ category: c.id })}>{c.name}</button>,
          )}
        </div>
      )}
      {!!topicList.length && (
        <details className="topic-list">
          <summary>Tag artikel {topics.length > 0 && `(${topics.length})`} <ChevronDown size={17} /></summary>
          <div className="topic-chips" role="group" aria-label="Tag artikel">
            {topicList.map(t => (
              <button key={t.id} type="button" aria-pressed={topics.includes(t.id)} onClick={() => toggleTopic(t.id)}>
                {t.name} · {t.count}
              </button>
            ))}
          </div>
        </details>
      )}
      <div ref={results} tabIndex={-1} className="result-summary scroll-mt-24">
        <p role="status">
          {matches.length ? `${start + 1}–${start + displayed.length} dari ${matches.length} ${name}` : "Tidak ada hasil. Coba kata lain."}
        </p>
        {filtered && <button type="button" className="text-link" onClick={() => update(defaults)}>Hapus filter</button>}
      </div>
      <div className={className}>
        {displayed.map((item, i) => children(item, i === 0, lead === item))}
      </div>
      {pages > 1 && (
        <nav aria-label="Halaman hasil" className="catalog-pages">
          <button type="button" disabled={page === 1} aria-label="Sebelumnya" onClick={() => goTo(page - 1)}><ChevronLeft size={18} /></button>
          {Array.from({ length: pages }, (_, i) => i + 1).map(n =>
            n === 1 || n === pages || Math.abs(page - n) <= 1
              ? <button key={n} type="button" aria-label={"Halaman " + n} aria-current={page === n ? "page" : undefined} onClick={() => goTo(n)}>{n}</button>
              : Math.abs(page - n) === 2 && <span aria-hidden="true" key={n}>…</span>,
          )}
          <button type="button" disabled={page === pages} aria-label="Berikutnya" onClick={() => goTo(page + 1)}><ChevronRight size={18} /></button>
        </nav>
      )}
    </>
  );
}
