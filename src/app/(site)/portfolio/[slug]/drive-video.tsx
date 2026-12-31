"use client";

import { useState } from "react";
import { PlayCircle } from "lucide-react";
import { OptimizedImage } from "@/components/optimized-image";

/** A poster-first facade: do not connect to Drive until the visitor chooses to watch. */
export function DriveVideo({ fileId, title, poster, viewUrl }: {
  fileId: string;
  title: string;
  poster: string | null;
  viewUrl: string;
}) {
  const [started, setStarted] = useState(false);
  const previewUrl = `https://drive.google.com/file/d/${fileId}/preview`;
  return (
    <figure className="space-y-2">
      <div className="relative aspect-video overflow-hidden rounded-2xl bg-black">
        {started ? (
          <iframe src={previewUrl} title={`Video proyek ${title}`} allow="fullscreen"
            allowFullScreen referrerPolicy="strict-origin-when-cross-origin"
            width={1280} height={720} className="absolute inset-0 h-full w-full border-0" />
        ) : (
          <button type="button" onClick={() => setStarted(true)}
            className="absolute inset-0 grid w-full place-items-center focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-white"
            aria-label="Tampilkan pemutar video Google Drive">
            {poster && <OptimizedImage quality={85} src={poster} alt="" sizes="(max-width: 850px) 90vw, 760px" className="object-cover" />}
            <span className="relative flex items-center gap-2 rounded-full bg-black/80 px-5 py-3 font-semibold text-white">
              <PlayCircle size={25} aria-hidden="true" /> Tonton trailer
            </span>
          </button>
        )}
      </div>
      <figcaption className="text-sm text-muted-foreground">
        Video dihosting di Google Drive. <a className="text-link" href={viewUrl} target="_blank" rel="noopener noreferrer">Buka di Google Drive</a>
      </figcaption>
    </figure>
  );
}
