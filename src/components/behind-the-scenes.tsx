import Image from "next/image";
import photo from "@/assets/ihsan-behind-the-scenes.png";

export function BehindTheScenes({ profile = false }: { profile?: boolean }) {
  return (
    <div className="behind-the-scenes">
      <Image
        src={photo}
        alt="Ihsan mengenakan headset sambil mengatur kamera di atas tripod"
        fill
        placeholder="blur"
        preload={profile}
        quality={90}
        sizes={profile
          ? "(max-width: 740px) 122vw, (max-width: 1320px) 67vw, 860px"
          : "(max-width: 740px) 122vw, (max-width: 1320px) 51vw, 645px"}
        className="object-cover"
      />
    </div>
  );
}
