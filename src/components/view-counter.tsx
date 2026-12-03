"use client";

import { useEffect, useRef } from "react";

/**
 * Client-side view counter (ISR FIX 2026-12-03).
 *
 * Di-mount oleh halaman detail (blog/portfolio) yang kini di-cache ISR.
 * RSC tidak boleh menulis DB saat cached, jadi increment viewCount
 * dilakukan dari browser sekali per kunjungan halaman.
 *
 * - `fired` ref: guard dedup (React StrictMode double-invoke effect di dev).
 * - `keepalive: true`: request tetap terkirim walau tab langsung ditutup.
 */
export function ViewCounter({ slug, type = "post" }: { slug: string; type?: "post" | "portfolio" }) {
  const fired = useRef(false);

  useEffect(() => {
    if (fired.current) return;
    fired.current = true;

    fetch("/api/views", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, type }),
      keepalive: true,
    }).catch(() => {
      /* fire-and-forget — kegagalan tracking tidak boleh mengganggu UX */
    });
  }, [slug, type]);

  return null;
}
