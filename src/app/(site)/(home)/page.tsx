import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ArrowDownRight, Download, Play, Briefcase, Quote, ChevronDown } from "lucide-react";
import { getHomeData } from "@/lib/queries";
import { Button } from "@/components/ui/button";
import { NewsletterForm } from "@/components/newsletter-form";
import { formatDateShort } from "@/lib/utils";
import { isMarketEnabled } from "@/lib/settings";
import { OptimizedImage } from "@/components/optimized-image";
import { ProfilePortrait } from "@/components/profile-portrait";

function ServiceImage() {
  return (
    <span aria-hidden>
      <Image alt="" src="/expertise.webp" width={900} height={300} quality={82}
        sizes="(max-width: 740px) 204px, (max-width: 1024px) 39vw, 408px" />
    </span>
  );
}

function SectionTitle({ title, href, label = "Lihat semua" }: { title: string; href: string; label?: string }) {
  return (
    <div className="home-heading">
      <h2>{title}</h2>
      <Link prefetch={false} href={href} aria-label={label + " " + title.toLowerCase()}>{label} <ArrowUpRight /></Link>
    </div>
  );
}

export default async function HomePage() {
  const { settings, featuredPortfolios, articles, latestCerts, latestGalleries, services, testimonial } = await getHomeData();
  const first = featuredPortfolios[0];
  const second = featuredPortfolios.slice(1).find(p => p.category?.id !== first?.category?.id) ?? featuredPortfolios[1];
  const selected = second ? [first, second] : featuredPortfolios;
  const cv = settings.owner_cv?.trim();
  const owner = settings.owner_name?.trim() || "Maulana Ihsan Rohim";
  const nickname = owner.split(" ").includes("Ihsan") ? "Ihsan" : owner.split(" ")[0];
  const serviceLink = (title: string) => {
    const entry = services.find(s => s.slug === title || s.title.toLowerCase().includes(title));
    return entry ? "/services#layanan-" + entry.slug : "/services";
  };

  return (
    <div className="home">
      <section className="section-pad">
        <div className="intro">
          <div className="intro-copy">
            <div className="intro-name">{owner}</div>
            <h1>Halo, aku <em>{nickname}!</em></h1>
            <p>Aku bikin website, memotret, dan bercerita lewat video.</p>
            <div className="intro-actions">
              <Button asChild><Link prefetch={false} href="/portfolio">Lihat karya <ArrowDownRight /></Link></Button>
              <Button asChild variant="outline">
                {cv && /^(https:\/\/|\/(?!\/))/i.test(cv)
                  ? <a href={cv} target="_blank" rel="noopener noreferrer" download>Unduh CV <Download /></a>
                  : <Link prefetch={false} href="/contact?topik=cv#pesan">Minta CV <ArrowUpRight /></Link>}
              </Button>
            </div>
          </div>
          <ProfilePortrait photo={settings.owner_photo} name={owner} />
        </div>
      </section>

      {selected.length > 0 && (
        <section className="section-pad">
          <SectionTitle title="Karya pilihan" href="/portfolio" />
          <div className="grid sm:grid-cols-2 gap-6">
            {selected.map(p => (
              <Link prefetch={false} key={p.id} href={`/portfolio/${p.slug}`} className="work-link group">
                <div className="relative aspect-video overflow-hidden rounded-3xl bg-muted">
                  {p.thumbnail
                    ? <OptimizedImage quality={85} src={p.thumbnail} alt="" sizes="(max-width: 639px) 91vw, (max-width: 1320px) 44vw, 588px" className="object-cover transition-transform duration-500 group-hover:scale-[1.035]" />
                    : <Briefcase className="size-14 absolute inset-0 m-auto text-primary" />}
                </div>
                <div className="flex items-start justify-between gap-2 mt-3 group-hover:text-primary">
                  <div>
                    <h3 className="font-bold text-xl lg:text-2xl">{p.title.split(" — ")[0]}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{p.title.split(" — ").slice(1).join(" — ") || p.category?.name}</p>
                  </div>
                  <ArrowUpRight />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="section-pad">
        <div className="home-about">
          <div className="relative aspect-[2.16] rounded-3xl overflow-hidden">
            <OptimizedImage src="/studio.webp" alt="Kamera dan laptop di meja kerja" sizes="(max-width: 740px) 91vw, (max-width: 1320px) 44vw, 570px" className="object-cover" />
          </div>
          <div>
            <h2>Tentang aku</h2>
            <p>Dari memotret produk sampai membuat halaman pemesanan, aku membantu pemilik usaha memperkenalkan produknya secara online.</p>
            <div className="flex flex-wrap gap-x-6 mt-3">
              <Link prefetch={false} className="text-link" href="/about">Kenal lebih dekat <ArrowUpRight /></Link>
              <Link prefetch={false} className="text-link" href="/skills">Keahlianku <ArrowUpRight /></Link>
            </div>
          </div>
        </div>
      </section>

      {services.length > 0 && (
        <section className="section-pad">
          <SectionTitle title="Layanan" href="/services" />
          <div className="expertise">
            <Link prefetch={false} href={serviceLink("photography")}><ServiceImage />Foto &amp; video</Link>
            <Link prefetch={false} href={serviceLink("website-development")}><ServiceImage />Website</Link>
            <Link prefetch={false} href={serviceLink("digital-marketing")}><ServiceImage />Pemasaran digital</Link>
          </div>
          <details className="mt-3">
            <summary className="flex items-center gap-2 min-h-11 w-fit text-sm font-semibold cursor-pointer">
              Daftar layanan lengkap <ChevronDown className="size-4" />
            </summary>
            <div className="service-index mt-2">
              {services.map(s => (
                <Link prefetch={false} key={s.id} href={`/services#layanan-${s.slug}`}>{s.title} <ArrowUpRight size={16} /></Link>
              ))}
            </div>
          </details>
        </section>
      )}

      {testimonial && (
        <section className="section-pad">
          <figure className="client-quote">
            <Quote className="size-8 text-primary mb-4" />
            <blockquote>“{testimonial.content}”</blockquote>
            <figcaption>
              <div><strong>{testimonial.name}</strong>
                <p className="text-sm text-muted-foreground">{[testimonial.position, testimonial.company].filter(Boolean).join(" · ")}</p>
              </div>
              <Link prefetch={false} className="text-link" href="/testimonials">Testimoni lainnya <ArrowUpRight /></Link>
            </figcaption>
          </figure>
        </section>
      )}

      {articles.length > 0 && (
        <section className="section-pad">
          <SectionTitle title="Artikel terbaru" href="/blog" />
          <div className="journal-list">
            {articles.map(a => (
              <Link prefetch={false} key={a.id} href={`/blog/${a.slug}`} className="journal-link">
                {a.coverImage && <div className="journal-thumb">
                  <OptimizedImage src={a.coverImage} alt="" quality={82} sizes="(max-width: 640px) 100px, 160px" className="object-cover" />
                </div>}
                <div>
                  <p className="text-sm text-muted-foreground mb-1">
                    {formatDateShort(a.publishedAt ?? a.createdAt)}
                    {a.readingTime ? ` · ${a.readingTime} menit baca` : ""}
                  </p>
                  <h3>{a.title}</h3>
                </div>
                <ArrowUpRight className="shrink-0 ml-auto hidden sm:block" />
              </Link>
            ))}
          </div>
        </section>
      )}

      {(latestGalleries.length > 0 || latestCerts.length > 0) && (
        <section className="section-pad grid gap-10 lg:grid-cols-2">
          {latestGalleries.length > 0 && (
            <div>
              <SectionTitle title="Galeri" href="/gallery" />
              <div className="grid grid-cols-3 gap-2">
                {latestGalleries.map(g => {
                  const image = g.thumbnail || (g.type === "VIDEO" ? null : g.url);
                  return (
                    <Link prefetch={false} key={g.id} aria-label={`Buka ${g.title}`} href={`/gallery#media-${encodeURIComponent(g.id)}`} className="group relative aspect-[4/3] rounded-2xl overflow-hidden bg-muted grid place-items-center">
                      {image && <OptimizedImage src={image} alt="" quality={85} sizes="(max-width: 1023px) 34vw, 215px" className="object-cover transition-transform duration-500 group-hover:scale-105" />}
                      {g.type === "VIDEO" && <Play size={34} className="relative rounded-full p-2 bg-black/70 text-white" />}
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
          {latestCerts.length > 0 && (
            <div>
              <SectionTitle title="Sertifikat" href="/certificates" />
              {latestCerts.map(c => (
                <Link prefetch={false} key={c.id} href={`/certificates/${c.slug}`} className="journal-link">
                  <div>
                    <h3>{c.title}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{c.issuer} · {formatDateShort(c.issueDate)}</p>
                  </div>
                  <ArrowUpRight className="ml-auto shrink-0 size-5" />
                </Link>
              ))}
            </div>
          )}
        </section>
      )}
      {isMarketEnabled(settings) && (
        <section className="section-pad">
          <SectionTitle title="Catatan pasar" href="/financial-market" label="Jelajahi" />
          <p>Analisis, daftar pantauan, berita, dan kalender ekonomi.</p>
        </section>
      )}
      {settings.newsletter_section !== "false" && (
        <section className="section-pad grid gap-5 items-center md:grid-cols-2">
          <div>
            <h2>Catatan dari Ihsan</h2>
            <p className="mt-2 text-muted-foreground">Dapatkan artikel terbaruku lewat email.</p>
          </div>
          <NewsletterForm />
        </section>
      )}
      <section className="section-pad">
        <div className="contact-band">
          <h2>Punya ide? Yuk, ngobrol!</h2>
          <Button asChild><Link href="/contact" prefetch={false}>Hubungi aku <ArrowUpRight /></Link></Button>
        </div>
      </section>
    </div>
  );
}
