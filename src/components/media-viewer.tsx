"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Play, X, ZoomIn, ZoomOut } from "lucide-react";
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

function FullPhoto({ photo }: { photo: Media }) {
  const [zoomed, setZoomed] = useState(false);
  const [ratio, setRatio] = useState<number>();
  const viewport = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = viewport.current;
    if (zoomed && node) {
      node.scrollLeft = (node.scrollWidth - node.clientWidth) / 2;
      node.scrollTop = (node.scrollHeight - node.clientHeight) / 2;
    }
  }, [zoomed, ratio]);

  return (
    <>
      <button type="button" className="viewer-zoom" aria-label={zoomed ? "Perkecil foto" : "Perbesar foto"}
        disabled={!ratio} onClick={() => setZoomed(value => !value)}>
        {zoomed ? <ZoomOut /> : <ZoomIn />}
      </button>
      <div ref={viewport} className="viewer-photo" data-zoomed={zoomed}>
        {/* Only the open photo uses the original file, with no second encoding. */}
        <img src={photo.url} alt={photo.title} decoding="async" draggable={false}
          onLoad={({ currentTarget }) => setRatio(currentTarget.naturalWidth / currentTarget.naturalHeight)}
          style={zoomed && ratio ? {
            width: `min(200cqw, ${200 * ratio}cqh)`,
            height: `min(200cqh, ${200 / ratio}cqw)`,
          } : undefined}
          onClick={() => setZoomed(value => !value)} />
      </div>
    </>
  );
}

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
          && !dialog.current?.querySelector('[data-zoomed="true"]')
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
              ) : <FullPhoto photo={active} />}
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
