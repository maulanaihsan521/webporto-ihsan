"use client";

import { type CSSProperties, useEffect, useMemo, useState } from "react";
import { Image as ImageIcon, Video as VideoIcon, LayoutGrid, Play, ChevronDown } from "lucide-react";
import { OptimizedImage } from "@/components/optimized-image";
import { MediaViewer } from "@/components/media-viewer";

const pageSize = 10;

export type GalleryCategoryItem = {
  id: string;
  name: string;
  slug: string;
  color: string | null;
};

export type GalleryItem = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  url: string;
  ratio: number;
  type: string; // IMAGE | VIDEO
  thumbnail: string | null;
  album: string | null;
  featured: boolean;
  category: GalleryCategoryItem | null;
};

type TypeFilter = "ALL" | "IMAGE" | "VIDEO";

type Filters = { filter: TypeFilter; category: string; album: string };
const empty: Filters = { filter: "ALL", category: "", album: "" };

function filterMedia(items: GalleryItem[], { filter, category, album }: Filters) {
  return items.filter(g =>
    (filter === "ALL" || g.type === filter) &&
    (!category || g.category?.id === category) &&
    (!album || g.album?.trim() === album),
  );
}

// Place each item in the shortest column, keeping earlier items still on "load more".
// Coordinates are percentages of the container width, including the gutters.
function masonry(items: GalleryItem[], columns: number, gap: number) {
  const width = (100 - gap * (columns - 1)) / columns;
  const heights = Array<number>(columns).fill(0);
  const cells = items.map(({ ratio }) => {
    const y = Math.min(...heights);
    const column = heights.indexOf(y);
    heights[column] = y + width / ratio + gap;
    return { x: column * (width + gap), y };
  });
  return { cells, width, height: Math.max(0, Math.max(...heights) - gap) };
}

const typeOptions: { value: TypeFilter; label: string; icon: typeof ImageIcon }[] = [
  { value: "ALL", label: "Semua", icon: LayoutGrid },
  { value: "IMAGE", label: "Foto", icon: ImageIcon },
  { value: "VIDEO", label: "Video", icon: VideoIcon },
];

export function GalleryView({
  galleries,
  categories,
}: {
  galleries: GalleryItem[];
  categories: GalleryCategoryItem[];
}) {
  const [limit, setLimit] = useState(pageSize);
  const [filters, setFilters] = useState(empty);
  const { filter, category, album } = filters;
  const [index, setIndex] = useState<number | null>(null);
  const albums = useMemo(() => Array.from(new Set(
    galleries.map(g => g.album?.trim()).filter((a): a is string => !!a),
  )).sort(), [galleries]);
  const hasFilters = filter !== "ALL" || !!category || !!album;
  const matches = filterMedia(galleries, filters);

  function update(patch: Partial<Filters>) {
    const next = { ...filters, ...patch };
    setFilters(next);
    setLimit(pageSize);
    const url = new URL(location.href);
    for (const key of ["jenis", "category", "album"]) url.searchParams.delete(key);
    if (next.filter !== "ALL") url.searchParams.set("jenis", next.filter === "IMAGE" ? "foto" : "video");
    if (next.category) url.searchParams.set("category", next.category);
    if (next.album) url.searchParams.set("album", next.album);
    history.replaceState(null, "", url);
  }

  useEffect(() => {
    const restore = () => {
      const params = new URLSearchParams(location.search);
      const type = params.get("jenis");
      const next: Filters = {
        filter: type === "foto" ? "IMAGE" : type === "video" ? "VIDEO" : "ALL",
        category: categories.find(c => c.id === params.get("category"))?.id ?? "",
        album: albums.find(a => a === params.get("album")) ?? "",
      };
      const selected = galleries.find(g => location.hash === "#media-" + encodeURIComponent(g.id));
      // A shared photo can be outside the first page or have moved to a new album.
      const result = selected ? filterMedia(galleries, next).indexOf(selected) : -1;
      const outside = !!selected && result < 0;
      const at = outside ? galleries.indexOf(selected) : result;
      setFilters(outside ? empty : next);
      setIndex(at < 0 ? null : at);
      if (at >= pageSize) setLimit(limit => Math.max(limit, Math.ceil((at + 1) / pageSize) * pageSize));
    };
    restore();
    window.addEventListener("popstate", restore);
    window.addEventListener("hashchange", restore);
    return () => {
      window.removeEventListener("popstate", restore);
      window.removeEventListener("hashchange", restore);
    };
  }, [galleries, categories, albums]);

  const visible = matches.slice(0, limit);
  const wide = masonry(visible, 3, 1.25);
  const narrow = masonry(visible, 2, 2.3);

  function view(at: number | null) {
    setIndex(at);
    const anchor = at === null ? "" : "#media-" + encodeURIComponent(matches[at].id);
    const url = location.pathname + location.search + anchor;
    if (at === null && history.state?.galleryOverlay) {
      history.back();
    } else if (at !== null && index === null) {
      history.pushState({ galleryOverlay: true }, "", url);
    } else {
      history.replaceState(history.state, "", url);
    }
  }

  return (
    <>
      <div className="filter-row">
        <div className="type-picker" role="group" aria-label="Jenis media">
          {typeOptions.map(({ value, label, icon: Icon }) => (
            <button type="button" key={value} aria-pressed={value === filter}
              onClick={() => update({ filter: value })}>
              <Icon size={16} />{label}
            </button>
          ))}
        </div>
        {categories.length > 0 && (
          <select className="filter-select" aria-label="Kategori galeri" value={category}
            onChange={e => update({ category: e.target.value })}>
            <option value="">Semua kategori</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        )}
        {albums.length > 0 && (
          <select className="filter-select" aria-label="Album" value={album}
            onChange={e => update({ album: e.target.value })}>
            <option value="">Semua album</option>
            {albums.map(a => <option key={a}>{a}</option>)}
          </select>
        )}
      </div>
      <div className="result-summary">
        <p role="status">
          {matches.length ? `Menampilkan ${Math.min(limit, matches.length)} dari ${matches.length} media` : "Tidak ada media yang cocok."}
        </p>
        {hasFilters && <button type="button" className="text-link" onClick={() => update(empty)}>Hapus filter</button>}
      </div>
      <div className="photo-grid" style={{
        "--wide-height": wide.height + "cqw", "--wide-width": wide.width + "%",
        "--narrow-height": narrow.height + "cqw", "--narrow-width": narrow.width + "%",
      } as CSSProperties}>
        {visible.map((g, i) => {
          const video = g.type === "VIDEO";
          const image = video ? g.thumbnail : g.url;
          return (
            <button type="button" key={g.id} className="photo-cell group"
              style={{
                aspectRatio: g.ratio,
                "--wide-x": wide.cells[i].x + "%", "--wide-y": wide.cells[i].y + "cqw",
                "--narrow-x": narrow.cells[i].x + "%", "--narrow-y": narrow.cells[i].y + "cqw",
              } as CSSProperties}
              onClick={() => view(i)}>
              <span className="sr-only">Buka {video ? "video" : "foto"} </span>
              {image && (
                <OptimizedImage src={image} alt="" priority={i === 0} quality={g.featured ? 90 : 85}
                  sizes="(max-width: 740px) 46vw, (max-width: 1320px) 31vw, 390px"
                  className="object-contain" />
              )}
              {video && <Play className="absolute top-3 right-3 p-2 size-9 bg-black/70 rounded-full text-white" />}
              {g.featured && <span className="absolute top-3 left-3 bg-black/75 text-white px-2.5 py-1 text-xs rounded-full">Pilihan</span>}
              <span className="photo-name">{g.title}</span>
            </button>
          );
        })}
      </div>
      {limit < matches.length && (
        <button type="button" className="load-more" onClick={() => setLimit(n => n + pageSize)}>
          Tampilkan lebih banyak <ChevronDown size={17} />
        </button>
      )}
      <MediaViewer items={matches} index={index} onChange={view} />
    </>
  );
}
