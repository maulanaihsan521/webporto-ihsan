"use client";

import { useEffect, useState } from "react";
import { TradingViewWidget } from "@/components/tradingview-widget";

type SymbolOption = { symbol: string; label: string; description?: string };

const SYMBOLS: SymbolOption[] = [
  {
    symbol: "FX_IDC:USDIDR",
    label: "USD/IDR",
    description: "Dolar Amerika / Rupiah Indonesia",
  },
  {
    symbol: "BINANCE:BTCUSDT",
    label: "BTC",
    description: "Bitcoin / Tether",
  },
  {
    symbol: "BINANCE:ETHUSDT",
    label: "ETH",
    description: "Ethereum / Tether",
  },
  {
    symbol: "OANDA:XAUUSD",
    label: "Gold",
    description: "Emas / Dolar Amerika",
  },
  {
    symbol: "INDEX:COMPOSITE",
    label: "IHSG",
    description: "Indeks Harga Saham Gabungan",
  },
  { symbol: "FOREXCOM:SPXUSD", label: "S&P 500" },
  { symbol: "FOREXCOM:NSXUSD", label: "NASDAQ" },
  { symbol: "DJI", label: "Dow Jones" },
  { symbol: "NI225", label: "Nikkei 225" },
  { symbol: "HSI", label: "Hang Seng" },
];

export function ChartWithSymbolPicker() {
  const [active, setActive] = useState(SYMBOLS[0]);
  const [isSmallScreen, setIsSmallScreen] = useState<boolean | null>(null);

  useEffect(() => {
    const query = matchMedia("(max-width: 640px)");
    const resize = () => setIsSmallScreen(query.matches);
    const update = () => setActive(SYMBOLS.find(item => location.hash === "#symbol-" + item.symbol) || SYMBOLS[0]);
    resize();
    update();
    query.addEventListener("change", resize);
    window.addEventListener("hashchange", update);
    return () => {
      query.removeEventListener("change", resize);
      window.removeEventListener("hashchange", update);
    };
  }, []);

  const chartConfig = {
    autosize: true,
    symbol: active.symbol,
    interval: "D",
    timezone: "Asia/Jakarta",
    theme: "dark",
    style: "1",
    locale: "id",
    grid: true,
    toolbar_bg: "transparent",
    enable_publishing: false,
    allow_symbol_change: false,
    hide_side_toolbar: isSmallScreen,
    withdateranges: true,
    details: false,
    studies: ["STD;SMA", "STD;RSI"],
    support_host: "https://www.tradingview.com",
  };

  return (
    <div className="space-y-5">
      <div className="topic-chips" role="group" aria-label="Instrumen">
        {SYMBOLS.map(item => (
          <button key={item.symbol} type="button" aria-pressed={item.symbol === active.symbol}
            onClick={() => {
              setActive(item);
              history.replaceState(null, "", "#symbol-" + item.symbol);
            }}>
            {item.label}
          </button>
        ))}
      </div>
      <div role="status" className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <strong className="font-mono text-lg">{active.symbol}</strong>
        {active.description && <span className="text-sm text-muted-foreground">{active.description}</span>}
      </div>
      <div className="bg-card border overflow-hidden rounded-2xl p-2 sm:p-3 h-[420px] sm:h-[520px] lg:h-[600px]">
        {isSmallScreen !== null && (
          <TradingViewWidget key={active.symbol} widgetType="chart" config={chartConfig} height="100%"
            loadingLabel={`Memuat grafik ${active.label}…`} />
        )}
      </div>
      <p className="text-sm text-muted-foreground">
        Grafik dari{" "}
        <a href="https://www.tradingview.com" target="_blank" rel="noopener noreferrer"
          className="font-medium text-foreground underline underline-offset-2">TradingView</a>.
        Data bisa tertunda dan ditampilkan untuk pembelajaran.
      </p>
    </div>
  );
}
