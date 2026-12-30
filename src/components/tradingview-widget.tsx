"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Maps a high-level `widgetType` to the actual TradingView embed script filename.
 */
const WIDGET_SCRIPT: Record<TradingViewWidgetProps["widgetType"], string> = {
  ticker: "embed-widget-ticker-tape.js",
  chart: "embed-widget-advanced-chart.js",
  calendar: "embed-widget-events.js",
  news: "embed-widget-timeline.js",
  market_overview: "embed-widget-market-overview.js",
  symbols: "embed-widget-symbol-info.js",
  screener: "embed-widget-screener.js",
  technical_analysis: "embed-widget-technical-analysis.js",
  company_profile: "embed-widget-company-profile.js",
  fundamental_data: "embed-widget-financials.js",
  topstories: "embed-widget-timeline.js",
};

export type TradingViewWidgetProps = {
  /**
   * Which TradingView widget to embed. Determines the script file used.
   */
  widgetType:
    | "ticker"
    | "chart"
    | "calendar"
    | "news"
    | "market_overview"
    | "symbols"
    | "screener"
    | "technical_analysis"
    | "company_profile"
    | "fundamental_data"
    | "topstories";
  /**
   * Configuration object that will be serialized into the script body.
   * TradingView reads this JSON to render the widget.
   */
  config: Record<string, unknown>;
  /**
   * Height of the container (px or any CSS string). TradingView widgets
   * collapse without a defined height, so a sensible default is provided.
   */
  height?: number | string;
  /**
   * Unique DOM id for the container (useful when stacking several widgets).
   */
  id?: string;
  className?: string;
  /**
   * Show a lightweight loading overlay while the TradingView iframe is being
   * created. Without it the container is a blank box for 1–3s, which users
   * perceive as "lag / frozen". Defaults to true.
   */
  showLoading?: boolean;
  /**
   * Optional label shown inside the loading overlay (e.g. "Memuat chart…").
   */
  loadingLabel?: string;
};

/**
 * Reusable TradingView widget embedder.
 *
 * TradingView widgets are loaded by injecting a `<script>` tag whose `src`
 * points at `https://s3.tradingview.com/external-embedding/embed-widget-*.js`
 * and whose `innerHTML` is the JSON config. The script creates an iframe
 * inside the container on load.
 *
 * Perf notes (2026-09-17 lag fix):
 * - The embed script gives no load callback, so a MutationObserver watches
 *   the container and hides the loading overlay once TradingView inserts its
 *   iframe (+400ms paint delay for a smooth handover to TV's own loader).
 * - The config is memoized and serialized into a stable string used as the
 *   single effect dependency — the widget only rebuilds when the config
 *   actually changes (value equality, not object identity).
 * - Theme: we read next-themes' resolved theme and inject
 *   `colorTheme: "dark" | "light"` unless the caller already specifies it.
 */
export function TradingViewWidget({
  widgetType,
  config,
  height = 400,
  id,
  className,
  showLoading = true,
  loadingLabel = "Memuat data pasar…",
}: TradingViewWidgetProps) {
  // Inner container that hosts the injected script + iframe. The overlay
  // lives in the outer wrapper so `innerHTML = ""` cleanup never wipes it.
  const containerRef = useRef<HTMLDivElement>(null);
  const { resolvedTheme } = useTheme();
  const [iframeReady, setIframeReady] = useState(false);

  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const theme = resolvedTheme === "light" ? "light" : "dark";
  const configKey = useMemo(() => JSON.stringify({
    ...config,
    colorTheme: theme,
    ...(widgetType === "chart" || "theme" in config ? { theme } : {}),
  }), [config, theme, widgetType]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !resolvedTheme) return;

    const script = document.createElement("script");
    script.src = `https://s3.tradingview.com/external-embedding/${WIDGET_SCRIPT[widgetType]}`;
    script.async = true;
    script.textContent = configKey;

    let finished = false;
    const finish = (ok: boolean) => {
      if (finished) return;
      finished = true;
      clearTimeout(timeout);
      observer.disconnect();
      setIframeReady(ok);
      setFailed(!ok);
    };
    const timeout = setTimeout(() => finish(false), 15000);
    const observer = new MutationObserver(() => {
      const frame = container.querySelector("iframe");
      if (!frame) return;
      if (!frame.title) frame.title = "TradingView · " + widgetType;
      finish(true);
    });
    observer.observe(container, { childList: true, subtree: true });
    script.onerror = () => finish(false);
    setFailed(false);
    setIframeReady(false);
    container.replaceChildren(script);
    return () => {
      finished = true;
      observer.disconnect();
      clearTimeout(timeout);
      script.onerror = null;
      container.replaceChildren();
    };
  }, [widgetType, configKey, attempt, resolvedTheme]);

  const heightStyle: React.CSSProperties =
    typeof height === "number" ? { height: `${height}px` } : { height };

  return (
    <div
      className={cn(
        "tradingview-widget-container relative w-full overflow-hidden rounded-xl",
        className,
      )}
      style={heightStyle}
      id={id}
      role="group" aria-label="TradingView"
    >
      {/* Script + iframe host — TradingView manages this subtree. */}
      <div ref={containerRef} className="h-full w-full" />

      {failed && (
        <div className="absolute inset-0 z-10 flex flex-wrap items-center justify-center gap-x-3 rounded-xl bg-muted px-2 text-sm">
          <p role="status">Data belum tersedia.</p>
          <button onClick={() => setAttempt(n => n + 1)} type="button" className="min-h-10 font-bold text-primary underline underline-offset-2">Coba lagi</button>
        </div>
      )}
      {showLoading && !failed && !iframeReady && (
        <div
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-xl bg-background/70 transition-opacity duration-300",

          )}
        >
          <Loader2 className="size-6 animate-spin text-primary" />
          <div className="shimmer h-1.5 w-40 rounded-full" />
          {loadingLabel && (
            <p className="text-xs text-muted-foreground">{loadingLabel}</p>
          )}
        </div>
      )}
    </div>
  );
}
