import { portraitSource } from "@/lib/portrait";
import Image from "next/image";
import cutout from "../../public/ihsan-cutout.webp";
import { OptimizedImage } from "./optimized-image";

export function ProfilePortrait({ photo, name }: { photo?: string; name: string }) {
  if (!photo) return null;
  const src = portraitSource(photo);
  const sizes = "(max-width: 470px) 77vw, (max-width: 740px) 320px, (max-width: 1319px) 42vw, 550px";
  return (
    <div className={src === "/ihsan-cutout.webp" ? "portrait cutout" : "portrait"}>
      <div className="relative size-full overflow-hidden rounded-[10%] bg-transparent">
        {src === "/ihsan-cutout.webp" ? (
          <Image src={cutout} alt={name} fill loading="eager" fetchPriority="high" quality={90} sizes={sizes} placeholder="blur" className="object-cover" />
        ) : (
          <OptimizedImage src={src} alt={name} priority quality={90} sizes={sizes} className="object-cover object-[50%_55%]" />
        )}
      </div>
    </div>
  );
}
