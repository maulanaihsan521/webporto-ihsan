"use client";

import { uploadBatch } from "@/components/admin/upload-media";
import { OptimizedImage } from "@/components/optimized-image";

import { useId, useState, useRef, useEffect, useCallback } from "react";
import { Upload, ImageIcon, X, Loader2, FileText, Film, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import { cn, formatBytes } from "@/lib/utils";
import { toast } from "sonner";

interface MediaItem {
  id: string;
  name: string;
  url: string;
  type: string;
  mimeType?: string | null;
  size: number;
  width?: number | null;
  height?: number | null;
  createdAt: string;
}

interface MediaPickerProps {
  value?: string | null;
  onChange: (url: string) => void;
  label?: string;
  accept?: "image" | "video" | "all";
  className?: string;
}

const ACCEPT_MAP: Record<NonNullable<MediaPickerProps["accept"]>, string> = {
  image: "IMAGE",
  video: "VIDEO",
  all: "",
};

export function MediaPicker({
  value,
  onChange,
  label = "Pilih Media",
  accept = "image",
  className,
}: MediaPickerProps) {
  const triggerId = useId();
  const request = useRef<AbortController | null>(null);
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selected, setSelected] = useState<string | null>(value ?? null);
  const [search, setSearch] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const fetchMedia = useCallback(async () => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (ACCEPT_MAP[accept]) params.set("type", ACCEPT_MAP[accept]);
      if (search) params.set("q", search);
      const res = await fetch(`/api/media?${params.toString()}`, { signal: controller.signal });
      if (!res.ok) throw new Error("Failed to load media");
      const data = await res.json();
      if (controller.signal.aborted) return;
      setItems(Array.isArray(data) ? data : []);
    } catch {
      if (controller.signal.aborted) return;
      setItems([]);
      toast.error("Gagal memuat media. Coba lagi.");
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, [accept, search]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(fetchMedia, search ? 250 : 0);
    return () => {
      window.clearTimeout(timer);
      request.current?.abort();
    };
  }, [open, fetchMedia, search]);

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const { saved, errors } = await uploadBatch(files, "/");
      if (saved.length) {
        toast.success(`${saved.length} file berhasil diunggah`);
        await fetchMedia();
        setSelected(saved[0].url);
      }
      if (errors.length) toast.error(`${errors.length} gagal. ${errors[0]}`);
    } catch (e: any) {
      toast.error(e?.message || "Upload gagal");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleConfirm = () => {
    if (selected) {
      onChange(selected);
      setOpen(false);
    }
  };

  const handleClear = () => {
    setSelected(null);
    onChange("");
  };

  const renderPreview = () => {
    if (!value) {
      return (
        <div className="flex aspect-video w-full items-center justify-center rounded-lg border border-dashed bg-muted/30 text-muted-foreground">
          <ImageIcon className="size-7" />
        </div>
      );
    }
    if (value.match(/\.(mp4|webm|ogg|mov)$/i) || accept === "video") {
      return (
        <video
          src={value}
          className="aspect-video w-full rounded-lg object-cover"
          controls
        />
      );
    }
    if (value.match(/\.(pdf|doc|docx)$/i)) {
      return (
        <div className="flex aspect-video w-full items-center justify-center rounded-lg border bg-muted/30 gap-2 text-muted-foreground">
          <FileText className="size-7" />
          <span className="text-xs">{value.split("/").pop()}</span>
        </div>
      );
    }
    return (
      <img
        src={value}
        alt={value.split("/").pop() || "media"}
        className="aspect-video w-full rounded-lg object-cover"
        onError={(e) => {
          e.currentTarget.style.display = "none";
        }}
      />
    );
  };

  return (
    <div className={cn("space-y-2", className)}>
      {label && <Label htmlFor={triggerId}>{label}</Label>}
      <div className="flex flex-wrap items-start gap-3">
        <div className="w-32 shrink-0">{renderPreview()}</div>
        <div className="flex min-w-0 max-w-full flex-col gap-2">
          <Dialog open={open} onOpenChange={next => {
            if (next) {
              setSelected(value ?? null);
              setSearch("");
            }
            setOpen(next);
          }}>
            <DialogTrigger asChild>
              <Button id={triggerId} type="button" variant="outline" size="sm" className="rounded-lg min-h-10" aria-label={label ? `Pilih media untuk ${label}` : "Pilih media"}>
                <ImageIcon className="size-4" /> Pilih media
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-3xl max-h-[85vh] flex flex-col">
              <DialogHeader>
                <DialogTitle>{label || "Pilih media"}</DialogTitle>
                <DialogDescription>Pilih dari pustaka atau unggah berkas baru.</DialogDescription>
              </DialogHeader>

              <div className="flex flex-col sm:flex-row gap-2">
                <div className="min-w-0 flex-1">
                  <Input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    type="search" aria-label="Cari media" placeholder="Cari media…"
                    className="rounded-lg"
                  />
                </div>
                <input
                  ref={fileRef}
                  type="file"
                  multiple
                  className="hidden"
                  accept={accept === "image" ? "image/*" : accept === "video" ? "video/*" : undefined}
                  onChange={(e) => handleUpload(e.target.files)}
                />
                <Button
                  type="button"
                  size="sm"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                  className="rounded-lg"
                >
                  {uploading ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
                  Unggah
                </Button>
              </div>

              <div className="min-h-32 flex-1 overflow-y-auto max-h-[55vh] -mx-1 px-1">
                {loading ? (
                  <div className="flex items-center justify-center py-16">
                    <Loader2 className="size-6 animate-spin text-muted-foreground" />
                  </div>
                ) : items.length === 0 ? (
                  <div className="py-16 text-center text-sm text-muted-foreground">
                    <ImageIcon className="size-8 mx-auto mb-2 opacity-40" />
                    Belum ada media. Upload file baru.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                    {items.map((m) => {
                      const active = selected === m.url;
                      return (
                        <button
                          type="button"
                          key={m.id}
                          aria-pressed={active}
                          onClick={() => setSelected(m.url)}
                          className={cn(
                            "group relative overflow-hidden rounded-lg border-2 transition-all text-left",
                            active ? "border-primary ring-2 ring-primary/30" : "border-transparent hover:border-primary/40"
                          )}
                        >
                          <div className="aspect-square bg-muted/30 flex items-center justify-center overflow-hidden">
                            {m.type === "IMAGE" ? (
                              <div className="relative size-full">
                                <OptimizedImage src={m.url} alt={m.name} sizes="(max-width: 640px) 28vw, 160px" className="object-contain" />
                              </div>
                            ) : m.type === "VIDEO" ? (
                              <div className="flex flex-col items-center gap-1 text-muted-foreground">
                                <Film className="size-6" />
                                <span className="text-[10px]">VIDEO</span>
                              </div>
                            ) : (
                              <div className="flex flex-col items-center gap-1 text-muted-foreground">
                                <FileText className="size-6" />
                                <span className="text-[10px]">{m.type}</span>
                              </div>
                            )}
                          </div>
                          <div className="p-1.5">
                            <p className="truncate text-[11px] font-medium">{m.name}</p>
                            <p className="text-[10px] text-muted-foreground">{formatBytes(m.size)}</p>
                          </div>
                          {active && (
                            <span className="absolute right-1.5 top-1.5 size-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow">
                              <Check className="size-3" />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap justify-between gap-2 pt-2 border-t">
                <Button type="button" variant="ghost" size="sm" onClick={() => setSelected(null)} disabled={!selected}>
                  <X className="size-4" /> Batal pilih
                </Button>
                <Button type="button" size="sm" onClick={handleConfirm} disabled={!selected}>
                  <Check className="size-4" /> Gunakan
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          {value && (
            <Button type="button" variant="ghost" size="sm" onClick={handleClear} className="text-muted-foreground">
              <X className="size-3.5" /> Hapus
            </Button>
          )}
          {value && (
            <p className="text-xs text-muted-foreground break-all max-w-[200px]">
              {value.split("/").pop()}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
