"use client";

import { useEffect, useState } from "react";
import { Tabs } from "@/components/ui/tabs";

export function MarketTabs({ children, showPortfolio }: { children: React.ReactNode; showPortfolio: boolean }) {
  const [active, setActive] = useState("overview");
  useEffect(() => {
    function openSection() {
      const link = window.location.hash.slice(1);
      const tab = link.startsWith("symbol-") ? "dashboard" : link;
      if (!["overview", "dashboard", "watchlist", "analysis", "education", "news"].includes(tab)
        && !(tab === "portfolio" && showPortfolio)) return;
      setActive(tab);
      requestAnimationFrame(() => document.getElementById("dashboard")?.scrollIntoView());
    }
    openSection();
    window.addEventListener("hashchange", openSection);
    return () => window.removeEventListener("hashchange", openSection);
  }, [showPortfolio]);

  return (
    <Tabs className="gap-6" value={active} onValueChange={tab => {
      setActive(tab);
      history.replaceState(null, "", "#" + tab);
    }}>
      {children}
    </Tabs>
  );
}
