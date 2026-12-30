"use client";

import { useEffect, useState } from "react";
import { MediaPicker } from "./media-picker";
import { adminOgImageFor, DEFAULT_OG_IMAGE, ogImageFor, positions, shareTitle, splitFrame } from "@/lib/og-image";
import { SITE_URL } from "@/lib/site-config";

type Props = {
  title: string;
  description: string;
  value: string;
  onChange: (value: string) => void;
  source?: string;
  fallback?: string;
  home?: boolean;
};

export function SharePreview({ title, description, value, onChange, source = "", fallback, home }: Props) {
  const [platform, setPlatform] = useState("WhatsApp");
  const { src, frame } = splitFrame(value || source);
  const image = home ? adminOgImageFor(value, SITE_URL)
    : value ? ogImageFor(value) : fallback || ogImageFor(source);
  const [result, setResult] = useState({url: "", message: ""});
  const info = result.url === image ? result.message : "";
  const [failed, setFailed] = useState("");
  const heading = home ? title : shareTitle(title);
  const whatsapp = platform === "WhatsApp";

  useEffect(() => {
    const setInfo = (message: string) => setResult({url: image, message});
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(image, { signal: controller.signal, credentials: "same-origin" });
        if (!response.ok || !response.headers.get("content-type")?.startsWith("image/")) throw Error();
        const bytes = (await response.blob()).size;
        if (controller.signal.aborted) return;
        const fallbackUsed = response.headers.get("x-og-fallback") === "1";
        setInfo((fallbackUsed ? "Sumber gagal dimuat, memakai gambar beranda. " : "") +
          Math.ceil(bytes / 1024) + " KB" + (bytes >= 600000 ? " · Terlalu besar untuk WhatsApp" : ""));
      } catch {
        if (!controller.signal.aborted) setInfo("Ukuran tidak dapat diperiksa.");
      }
    }, 300);
    return () => { controller.abort(); clearTimeout(timer); };
  }, [image]);

  return (
    <section className="min-w-0 space-y-3 rounded-xl border p-3">
      <MediaPicker label="Gambar khusus tautan (opsional)" value={splitFrame(value).src}
        onChange={onChange} accept="image" />
      {src && image.startsWith("/api/og-image?") && !image.includes("layout=blog") && (
        <label className="block text-xs">Bingkai gambar
          <select className="mt-1 block w-full rounded-lg border bg-background p-2 text-sm"
            value={frame} onChange={e => onChange(src + "#og=" + e.target.value)}>
            {Object.entries(positions).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
          </select>
        </label>
      )}
      {value && <button type="button" className="text-xs text-primary underline" onClick={() => onChange("")}>Kembali ke gambar otomatis</button>}
      <div className="flex flex-wrap gap-1" aria-label="Simulasi pratinjau">
        {["WhatsApp", "Facebook", "LinkedIn"].map(name =>
          <button key={name} type="button" aria-pressed={platform === name} onClick={() => setPlatform(name)}
            className="rounded-lg px-2 py-2 text-xs aria-pressed:bg-primary aria-pressed:text-primary-foreground">{name}</button>)}
      </div>
      <div className={"mx-auto max-w-md overflow-hidden rounded-xl border " +
        (whatsapp ? "bg-emerald-50 dark:bg-emerald-950" : platform === "LinkedIn" ? "bg-sky-50 dark:bg-sky-950" : "bg-muted")}>
        <img key={image} src={failed === image ? DEFAULT_OG_IMAGE : image} alt="" className="aspect-[1200/630] w-full object-contain"
          onError={() => setFailed(image)} />
        <div className="space-y-1 p-3 [overflow-wrap:anywhere]">
          {platform === "Facebook" && <small className="uppercase">{new URL(SITE_URL).host}</small>}
          <p className="line-clamp-2 text-sm font-semibold">{heading || "Judul belum diisi"}</p>
          {platform !== "LinkedIn" && <p className="line-clamp-2 text-xs">{description}</p>}
          {platform !== "Facebook" && <small>{new URL(SITE_URL).host}</small>}
        </div>
      </div>
      <p className="text-xs text-muted-foreground" aria-live="polite">Simulasi · {failed === image ? "Gambar tidak tersedia" : info || "Memeriksa ukuran…"}</p>
      {title.length > 65 && <p className="text-xs text-amber-700 dark:text-amber-300">Judul panjang ({title.length} karakter). {heading !== title ? "Versi ringkas di atas digunakan untuk tautan." : "Judul bisa terpotong di layar kecil."}</p>}
    </section>
  );
}
