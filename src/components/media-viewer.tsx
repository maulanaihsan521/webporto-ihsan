"use client";

import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import { OptimizedImage } from "./optimized-image";

type Media = {
  id: string;
  title: string;
  url: string;
  thumbnail?: string | null;
  description?: string | null;
  album?: string | null;
  type?: string;
};

type ViewerProps = {
  items: Media[];
  index: number | null;
  onChange: (index: number | null) => void;
};

export function MediaViewer({ items, index, onChange }: ViewerProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const active = index === null ? undefined : items[index];
  const isOpen = !!active;
  const move = (step: number) => {
    if (index !== null && items.length > 1) onChange((index + step + items.length) % items.length);
  };

  useEffect(() => {
    const node = dialog.current;
    if (isOpen) node?.showModal();
    else node?.close();
    return () => node?.close();
  }, [isOpen]);

  return (
    <dialog ref={dialog} className="media-viewer" aria-label="Galeri media"
      onCancel={() => onChange(null)}
      onKeyDown={e => {
        if (e.target instanceof HTMLVideoElement || e.altKey || e.ctrlKey || e.metaKey) return;
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          move(e.key === "ArrowRight" ? 1 : -1);
        }
      }}
      onTouchStart={e => {
        const first = e.touches[0];
        touch.current = e.touches.length === 1 && !(e.target instanceof HTMLVideoElement)
          ? { x: first.clientX, y: first.clientY } : null;
      }}
      onTouchCancel={() => { touch.current = null; }}
      onTouchEnd={e => {
        const start = touch.current;
        touch.current = null;
        if (!start || e.touches.length || (window.visualViewport?.scale ?? 1) !== 1) return;
        const dx = e.changedTouches[0].clientX - start.x;
        if (Math.abs(dx) > 55 && Math.abs(dx) > 2 * Math.abs(e.changedTouches[0].clientY - start.y)) {
          move(dx > 0 ? -1 : 1);
        }
      }}>
      {active && index !== null && (
        <>
          <button type="button" className="viewer-close" aria-label="Tutup galeri" onClick={() => onChange(null)}><X /></button>
          <div className="viewer-stage">
            <div key={active.id} className="relative size-full grid place-items-center">
              {active.type === "VIDEO" ? (
                /\.(mp4|webm|ogg)(?:[?#]|$)/i.test(active.url) ? (
                  <video controls playsInline className="absolute size-full object-contain" src={active.url}
                    aria-label={active.title} poster={active.thumbnail || undefined} preload="metadata" />
                ) : (
                  <>
                    {active.thumbnail && <OptimizedImage src={active.thumbnail} alt="" sizes="100vw" className="object-contain opacity-65" />}
                    <a href={active.url} target="_blank" rel="noopener noreferrer" className="relative flex items-center gap-2 rounded-full bg-white text-black px-5 py-3 font-bold">
                      <Play size={20} /> Buka video
                    </a>
                  </>
                )
              ) : <OptimizedImage src={active.url} alt={active.title} sizes="100vw" quality={82} className="object-contain" />}
            </div>
            {items.length > 1 && (
              <>
                <button type="button" aria-label="Media sebelumnya" className="viewer-prev" onClick={() => move(-1)}><ChevronLeft /></button>
                <button type="button" aria-label="Media berikutnya" className="viewer-next" onClick={() => move(1)}><ChevronRight /></button>
              </>
            )}
          </div>
          <div className="viewer-caption" aria-live="polite" aria-atomic="true">
            <div>
              <strong>{active.title}</strong>
              {active.description && <p>{active.description}</p>}
              {active.album && <p>{active.album}</p>}
            </div>
            <span className="shrink-0 tabular-nums">{index + 1} / {items.length}</span>
          </div>
        </>
      )}
    </dialog>
  );
}
