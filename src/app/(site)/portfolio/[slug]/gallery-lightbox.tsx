"use client";

import { useState } from "react";
import { ZoomIn } from "lucide-react";
import { MediaViewer } from "@/components/media-viewer";
import { OptimizedImage } from "@/components/optimized-image";

export type GalleryImage = { id: string; url: string; caption: string | null; order: number };

export function GalleryLightbox({ images }: { images: GalleryImage[] }) {
  const [index, setIndex] = useState<number | null>(null);
  const items = images.map((image, i) => ({ ...image, title: image.caption || "Gambar " + (i + 1) }));
  if (!items.length) return null;

  return (
    <>
      <div className="project-grid">
        {items.map((image, i) => (
          <button key={image.id} type="button" className="group relative overflow-hidden rounded-2xl bg-muted"
            onClick={() => setIndex(i)} aria-label={"Perbesar " + image.title}>
            <OptimizedImage src={image.url} alt={image.title} quality={85} sizes="(max-width: 620px) 92vw, (max-width: 960px) 46vw, 410px"
              className="object-contain transition-transform duration-300 group-hover:scale-[1.03]" />
            <ZoomIn className="absolute bottom-3 right-3 bg-black/65 text-white rounded-full size-9 p-2" />
          </button>
        ))}
      </div>
      <MediaViewer index={index} items={items} onChange={setIndex} />
    </>
  );
}
