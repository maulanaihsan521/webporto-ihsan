"use client";

import { useState, useMemo } from "react";
import { Search, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface Column<T> {
  key: string;
  header: string;
  render?: (row: T) => React.ReactNode;
  className?: string;
  sortable?: boolean;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  searchKeys?: (keyof T)[];
  pageSize?: number;
  emptyMessage?: string;
  actions?: (row: T) => React.ReactNode;
  searchPlaceholder?: string;
}

export function DataTable<T extends { id: string }>({
  data, columns, searchKeys, pageSize = 10, emptyMessage = "Tidak ada data yang cocok.",
  actions, searchPlaceholder = "Cari data",
}: DataTableProps<T>) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const filtered = useMemo(() => {
    let result = data;
    if (search && searchKeys) {
      const q = search.trim().toLowerCase();
      result = data.filter((row) =>
        searchKeys.some((k) => String(row[k] ?? "").toLowerCase().includes(q))
      );
    }
    if (sortKey) {
      result = result.toSorted((a, b) => {
        const av = a[sortKey as keyof T];
        const bv = b[sortKey as keyof T];
        if (av == null) return bv == null ? 0 : 1;
        if (bv == null) return -1;
        if (typeof av === "number" && typeof bv === "number") {
          return sortDir === "asc" ? av - bv : bv - av;
        }
        return sortDir === "asc"
          ? String(av).localeCompare(String(bv), "id", { numeric: true })
          : String(bv).localeCompare(String(av), "id", { numeric: true });
      });
    }
    return result;
  }, [data, search, searchKeys, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paged = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const toggleSort = (key: string) => {
    setPage(1);
    if (sortKey === key) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  const sortable = columns.filter(col => col.sortable);

  return (
    <div className="studio-dataset space-y-3">
      <div className="studio-filters flex flex-wrap gap-2">
        {searchKeys?.length ? (
          <div className="relative flex-1 min-w-0 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              type="search" value={search} placeholder={searchPlaceholder} aria-label={searchPlaceholder}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="pl-9 rounded-xl"
            />
          </div>
        ) : null}
        {sortable.length > 0 && (
          <select className="studio-sort" aria-label="Urutkan data" value={sortKey ? sortKey + ":" + sortDir : ""}
            onChange={e => {
              const [key, dir] = e.target.value.split(":");
              setSortKey(key || null);
              setSortDir(dir === "desc" ? "desc" : "asc");
              setPage(1);
            }}>
            <option value="">Urutkan</option>
            {sortable.map(col => (
              <optgroup key={col.key} label={col.header}>
                <option value={col.key + ":asc"}>{col.header} ↑</option>
                <option value={col.key + ":desc"}>{col.header} ↓</option>
              </optgroup>
            ))}
          </select>
        )}
      </div>
      {paged.length > 0 ? (
        <div className="studio-table-wrap" tabIndex={0} role="region" aria-label="Daftar data">
          <table className="w-full text-sm">
            <caption className="sr-only">{columns.map(col => col.header).join(", ")}</caption>
            <thead>
              <tr className="border-b bg-muted/30">
                {columns.map((col) => (
                  <th scope="col" key={col.key}
                    aria-sort={sortKey === col.key ? (sortDir === "asc" ? "ascending" : "descending") : undefined}
                    className={cn("text-left px-4 py-3 font-medium text-muted-foreground whitespace-nowrap", col.className)}>
                    {col.sortable ? (
                      <button type="button" className="flex items-center gap-1 hover:text-foreground"
                        onClick={() => toggleSort(col.key)}>
                        {col.header}
                        <span aria-hidden>{sortKey === col.key ? (sortDir === "asc" ? "↑" : "↓") : "↕"}</span>
                      </button>
                    ) : col.header}
                  </th>
                ))}
                {actions && <th scope="col" className="text-right px-4 py-3 font-medium text-muted-foreground">Aksi</th>}
              </tr>
            </thead>
            <tbody>
              {paged.map(row => (
                <tr key={row.id} className="border-b last:border-0 hover:bg-accent/40 transition-colors">
                  {columns.map(col => (
                    <td key={col.key} className={cn("px-4 py-3 align-middle", col.className)}>
                      <span className="studio-cell-label">{col.header}</span>
                      <div className="min-w-0">{col.render ? col.render(row) : String(row[col.key as keyof T] ?? "")}</div>
                    </td>
                  ))}
                  {actions && (
                    <td className="studio-row-actions px-4 py-3">
                      <div className="flex flex-wrap sm:flex-nowrap justify-end gap-1">{actions(row)}</div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p role="status" className="rounded-2xl border py-12 text-center text-sm text-muted-foreground">{emptyMessage}</p>
      )}
      {totalPages > 1 && (
        <nav className="flex flex-wrap items-center justify-between gap-2 py-2" aria-label="Halaman data">
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {(currentPage - 1) * pageSize + 1}–{Math.min(currentPage * pageSize, filtered.length)} dari {filtered.length}
          </p>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="icon" aria-label="Halaman pertama" disabled={currentPage === 1} onClick={() => setPage(1)}>
              <ChevronsLeft />
            </Button>
            <Button variant="outline" size="icon" aria-label="Halaman sebelumnya" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>
              <ChevronLeft />
            </Button>
            <span className="min-w-14 text-center text-sm">{currentPage} / {totalPages}</span>
            <Button variant="outline" size="icon" aria-label="Halaman berikutnya" disabled={currentPage === totalPages} onClick={() => setPage(currentPage + 1)}>
              <ChevronRight />
            </Button>
            <Button variant="outline" size="icon" aria-label="Halaman terakhir" disabled={currentPage === totalPages} onClick={() => setPage(totalPages)}>
              <ChevronsRight />
            </Button>
          </div>
        </nav>
      )}
    </div>
  );
}
