"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

export function ScrollToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const marker = document.getElementById("site-start");
    if (!marker) return;
    const observer = new IntersectionObserver(([entry]) => setShow(!entry.isIntersecting), {
      rootMargin: "580px 0px 0px",
    });
    observer.observe(marker);
    return () => observer.disconnect();
  }, []);
  return show ? (
    <a className="back-top" href="#konten-utama" aria-label="Kembali ke atas"><ArrowUp size={19} /></a>
  ) : null;
}
