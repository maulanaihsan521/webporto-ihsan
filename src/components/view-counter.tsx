"use client";

import { useEffect, useRef } from "react";

import { useAnalyticsConsent } from "./cookie-consent";
export function ViewCounter({ slug, type = "post" }: { slug: string; type?: "post" | "portfolio" }) {
  const consent = useAnalyticsConsent();
  const fired = useRef<string | null>(null);

  useEffect(() => {
    const key = type + ":" + slug;
    if (consent !== "accepted" || fired.current === key) return;
    fired.current = key;

    fetch("/api/views", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, type }),
      keepalive: true,
    }).catch(() => {
      /* fire-and-forget — kegagalan tracking tidak boleh mengganggu UX */
    });
  }, [consent, slug, type]);

  return null;
}
