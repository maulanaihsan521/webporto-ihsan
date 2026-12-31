import Image from "next/image";

// Fill an explicitly sized relative container. Only route configured hosts through Next.
function canOptimize(src: string) {
  if (src.startsWith("/") && !src.startsWith("//")) return true;
  try {
    const { hostname, protocol } = new URL(src);
    return protocol === "https:" && (hostname.endsWith(".supabase.co") || hostname.endsWith(".supabase.in"));
  } catch {
    return false;
  }
}

export function OptimizedImage({
  src,
  alt,
  className,
  sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw",
  priority = false,
  quality = 82,
}: {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  quality?: number;
}) {
  if (!src) return <div className={className} aria-hidden="true" />;
  if (!canOptimize(src)) {
    return (
      <img src={src} alt={alt} className={`absolute inset-0 size-full ${className ?? ""}`}
        loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} decoding="async" />
    );
  }

  return (
    <Image src={src} alt={alt} fill sizes={sizes} quality={quality} loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"} className={className} />
  );
}
