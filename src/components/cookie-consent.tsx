"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

type Choice = "accepted" | "declined";
const key = "cookie-consent";
const changeEvent = "portfolio:consent";
const openEvent = "portfolio:preferences";
let temporary: Choice | undefined;

function readConsent() {
  if (temporary) return temporary;
  try {
    const value = localStorage.getItem(key);
    if (value === "accepted" || value === "declined") return value;
  } catch { /* Private browsing may disable storage. */ }
  return "unknown" as const;
}

function subscribe(listener: () => void) {
  const sync = (e: StorageEvent) => {
    if (e.key !== key && e.key !== null) return;
    temporary = undefined;
    listener();
  };
  window.addEventListener("storage", sync);
  window.addEventListener(changeEvent, listener);
  return () => {
    window.removeEventListener("storage", sync);
    window.removeEventListener(changeEvent, listener);
  };
}

export function useAnalyticsConsent() {
  return useSyncExternalStore(subscribe, readConsent, () => null);
}

export function CookieSettingsButton() {
  return (
    <button type="button" className="min-h-11 hover:text-primary"
      onClick={() => window.dispatchEvent(new Event(openEvent))}>
      Pengaturan cookie
    </button>
  );
}

export function CookieConsent() {
  const consent = useAnalyticsConsent();
  const panel = useRef<HTMLElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    const open = () => {
      opener.current = document.activeElement as HTMLElement;
      setEditing(true);
      requestAnimationFrame(() => panel.current?.focus());
    };
    window.addEventListener(openEvent, open);
    return () => window.removeEventListener(openEvent, open);
  }, []);

  function save(value: Choice) {
    try {
      localStorage.setItem(key, value);
      temporary = undefined;
    } catch { temporary = value; }
    window.dispatchEvent(new Event(changeEvent));
    setEditing(false);
    opener.current?.focus({ preventScroll: true });
    opener.current = null;
  }

  if (!consent || (consent !== "unknown" && !editing)) return null;
  return (
    <section className="analytics-notice" data-editing={editing} aria-labelledby="stats-title" ref={panel} tabIndex={-1}>
      <p>
        <strong className="block" id="stats-title">Izinkan statistik kunjungan?</strong>
        <span className="text-muted-foreground">Aku menghitung halaman yang dibaca untuk memilih topik berikutnya. </span>
        <Link prefetch={false} href="/privacy-policy#cookies" className="text-primary underline underline-offset-2">Privasi</Link>
      </p>
      <div className="flex gap-2">
        <button type="button" aria-pressed={consent === "declined"} onClick={() => save("declined")}>Tolak</button>
        <button type="button" aria-pressed={consent === "accepted"} onClick={() => save("accepted")}>Terima</button>
      </div>
    </section>
  );
}
