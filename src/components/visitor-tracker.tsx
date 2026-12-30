"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useAnalyticsConsent } from "./cookie-consent";

export function VisitorTracker() {
  const pathname = usePathname();
  const consent = useAnalyticsConsent();
  const last = useRef<string | null>(null);

  useEffect(() => {
    if (!consent) return;
    if (consent !== "accepted") {
      try { sessionStorage.removeItem("session_id"); } catch { /* storage unavailable */ }
      last.current = null;
      return;
    }
    if (last.current === pathname) return;
    let sessionId: string;
    try {
      sessionId = sessionStorage.getItem("session_id") || crypto.randomUUID();
      sessionStorage.setItem("session_id", sessionId);
    } catch { return; }
    last.current = pathname;
    const referrer = document.referrer ? new URL(document.referrer).origin : null;
    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: pathname, referrer, sessionId }),
      keepalive: true,
    }).catch(() => {});
  }, [consent, pathname]);

  return null;
}
