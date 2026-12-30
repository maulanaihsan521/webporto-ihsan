"use client";

import { useSyncExternalStore } from "react";
import { formatDateShort, formatDateTime, timeAgo } from "@/lib/utils";

const listeners = new Set<() => void>();
let now: number | null = null;
let clock: ReturnType<typeof setInterval> | undefined;

// One clock for the whole list. SSR and the first client render show the same
// calendar date, even when an ISR page was cached or a minute just rolled over.
function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    now = Date.now();
    clock = setInterval(() => {
      now = Date.now();
      listeners.forEach(notify => notify());
    }, 60_000);
  }
  return () => {
    listeners.delete(listener);
    if (!listeners.size) {
      clearInterval(clock);
      now = null;
    }
  };
}

const getSnapshot = () => now;
const serverSnapshot = () => null;

export function RelativeTime({ date }: { date: string }) {
  const timestamp = useSyncExternalStore(subscribe, getSnapshot, serverSnapshot);
  return (
    <time dateTime={date} title={formatDateTime(date)}>
      {timestamp === null ? formatDateShort(date) : timeAgo(date, timestamp)}
    </time>
  );
}
