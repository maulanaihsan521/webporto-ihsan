import { Star } from "lucide-react";
import { db } from "@/lib/db";
import { getBaseUrl } from "@/lib/server-site-config";
import { getInitials, safeJsonLd } from "@/lib/utils";
import { pageMetadata } from "@/lib/page-metadata";
import { NextStep } from "@/components/profile-sections";
import { OptimizedImage } from "@/components/optimized-image";
import { TestimonialCarousel, type TestimonialItem } from "./testimonial-carousel";

export const metadata = pageMetadata(
  "/testimonials",
  "Testimoni",
  "Baca pengalaman orang yang pernah bekerja sama denganku dan pendapat mereka tentang proses serta hasilnya.",
);

export default async function TestimonialsPage() {
  const testimonials = await db.testimonial.findMany({
    orderBy: { order: "asc" },
  });

  const featured = testimonials.filter((t) => t.featured);
  const featuredItems: TestimonialItem[] = featured.map(
    (t) => ({
      id: t.id,
      name: t.name,
      position: t.position,
      company: t.company,
      avatar: t.avatar,
      rating: t.rating,
      content: t.content,
    }),
  );

  const total = testimonials.length;
  const avgRating =
    total > 0
      ? testimonials.reduce((s, t) => s + t.rating, 0) / total
      : 0;
  const testimonialsUrl = `${await getBaseUrl()}/testimonials`;
  const testimonialsJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Testimoni Klien Maulana Ihsan Rohim",
    url: testimonialsUrl,
    inLanguage: "id-ID",
    mainEntity: {
      "@type": "ItemList",
      itemListElement: testimonials.map((t, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: [t.name, t.position, t.company].filter(Boolean).join(" — "),
      })),
    },
  };

  const useCarousel = featuredItems.length > 2;
  const list = useCarousel ? testimonials.filter(t => !t.featured) : testimonials;
  return (
    <div className="section-pad profile-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(testimonialsJsonLd) }} />
      <div className="chapter-heading">
        <h1>Kata <em>klien</em></h1>
        <p>{total ? `Pengalaman bekerja denganku, diceritakan oleh klien sendiri. Rata-rata penilaian ${avgRating.toLocaleString("id-ID", { maximumFractionDigits: 1 })} dari 5 berdasarkan ${total} ulasan.` : "Belum ada ulasan yang dipublikasikan."}</p>
      </div>
      {useCarousel && <TestimonialCarousel items={featuredItems} />}
      <div className="voices">
        {list.map(t => (
          <figure key={t.id}>
            <div className="flex gap-1 text-primary" role="img" aria-label={`${t.rating} dari 5 bintang`}>
              {Array.from({ length: t.rating }, (_, i) => <Star key={i} size={18} fill="currentColor" />)}
            </div>
            <blockquote>“{t.content}”</blockquote>
            <figcaption>
              <div className="relative size-12 rounded-full bg-accent text-primary font-bold grid place-items-center shrink-0 overflow-hidden">
                {t.avatar ? <OptimizedImage src={t.avatar} alt="" sizes="48px" className="object-cover" /> : getInitials(t.name)}
              </div>
              <div><strong>{t.name}</strong>
                <p className="text-sm text-muted-foreground">{[t.position, t.company].filter(Boolean).join(" · ")}</p>
              </div>
            </figcaption>
          </figure>
        ))}
      </div>
      <NextStep title="Mari bahas proyekmu" href="/contact" label="Hubungi aku" secondary={["/portfolio", "Lihat karya"]} />
    </div>
  );
}
