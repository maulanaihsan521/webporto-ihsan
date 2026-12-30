import Link from "next/link";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { getBaseUrl } from "@/lib/server-site-config";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { SITE_URL, SITE_CONFIG } from "@/lib/site-config";
import { filterValidSocials } from "@/lib/social-utils";
import { safeJsonLd } from "@/lib/utils";
import { pageMetadata } from "@/lib/page-metadata";
import { ProfilePortrait } from "@/components/profile-portrait";
import { ProfileNav, Period, NextStep } from "@/components/profile-sections";

export const metadata = pageMetadata(
  "/about",
  "Tentang aku",
  "Kenali Maulana Ihsan Rohim, caraku bekerja, dan bagaimana aku memadukan website, fotografi, video, dan pemasaran digital.",
);

export default async function AboutPage() {
  const [settings, experiences, educations] = await Promise.all([
    getSettings(),
    // Urutan sama dengan halaman /experience & /education — konsistensi antar halaman
    db.experience.findMany({ take: 2, select: { id: true, position: true, company: true, startDate: true, endDate: true, current: true }, orderBy: [{ order: "asc" }, { startDate: "desc" }] }),
    db.education.findMany({ select: { id: true, institution: true, degree: true, field: true, startDate: true, endDate: true, current: true }, orderBy: [{ order: "asc" }, { startDate: "desc" }] }),
  ]);

  const ownerName = settings.owner_name || "Maulana Ihsan Rohim";
  const profession =
    settings.owner_profession || "Freelancer Digital Marketing & Financial Market Analyst";
  const professionParts = profession
    .split("|")
    .map((p) => p.trim())
    .filter(p => p && !(educations.some(e => e.current) && /information systems graduate/i.test(p)));
  const description = settings.site_description || "";
  const vision = settings.owner_vision || "";
  const mission = settings.owner_mission || "";
  const values = settings.owner_values
    ? settings.owner_values.split(",").map((v) => v.trim()).filter(Boolean)
    : [];
  const hobbies = settings.owner_hobbies
    ? settings.owner_hobbies.split(",").map((v) => v.trim()).filter(Boolean)
    : [];
  const languages = settings.owner_languages
    ? settings.owner_languages.split(",").map((v) => v.trim()).filter(Boolean)
    : [];


  const ownerPhoto = settings.owner_photo || "";

  // ===== JSON-LD ProfilePage + Person — entity SEO (selalu dengan About page) =====
  const baseUrl = await getBaseUrl();
  const aboutUrl = baseUrl + "/about";
  const socials = filterValidSocials({
    github: settings.social_github || "",
    linkedin: settings.social_linkedin || "",
    instagram: settings.social_instagram || "",
    tiktok: settings.social_tiktok || "",
    whatsapp: settings.social_whatsapp || "",
  });

  const aboutJsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    name: `Tentang ${ownerName}`,
    url: aboutUrl,
    inLanguage: "id-ID",
    mainEntity: {
      "@type": "Person",
      name: ownerName,
      alternateName: [...SITE_CONFIG.alternateName],
      url: SITE_URL,
      description: description,
      jobTitle: professionParts.join(", "),
      ...(settings.owner_email ? { email: settings.owner_email } : {}),
      ...(settings.owner_phone ? { telephone: settings.owner_phone } : {}),
      ...(ownerPhoto ? { image: ownerPhoto } : {}),
      ...(settings.owner_location
        ? {
            address: {
              "@type": "PostalAddress",
              addressLocality: settings.owner_location,
              addressCountry: "ID",
            },
          }
        : {}),
      ...(socials.length > 0 ? { sameAs: socials } : {}),
      ...(educations.length > 0
        ? {
            alumniOf: educations.filter(e => !e.current).map((e) => ({
              "@type": "EducationalOrganization",
              name: e.institution,
            })),
          }
        : {}),
      ...(languages.length > 0
        ? { knowsLanguage: languages.map((l) => l.split("(")[0].trim()) }
        : {}),
      ...(values.length > 0 ? { knowsAbout: values } : {}),
    },
  };

  return (
    <div className="relative">
      {/* Structured data: ProfilePage + Person (rich result Google) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(aboutJsonLd) }}
      />

      <div className="section-pad profile-page">
        <ProfileNav active="/about" />
        <section className="bio-heading">
          <ProfilePortrait photo={ownerPhoto} name={ownerName} />
          <div>
            {settings.owner_location && <div className="intro-name mb-4">{settings.owner_location}</div>}
            <h1>Tentang <em>{ownerName.split(" ").includes("Ihsan") ? "Ihsan" : ownerName.split(" ")[0]}</em></h1>
            <p>Aku {ownerName}. Di balik kamera, aku suka menangkap momen yang sering terlewat. Di depan laptop, aku merangkai foto, video, dan kode menjadi website yang mudah digunakan.</p>
            <p>Bekal multimedia dan Sistem Informasi membantuku mengerjakan satu proyek dari dua sisi. Aku memikirkan apa yang ingin dilihat orang, lalu bagaimana mereka bisa menemukan dan memesan produk dengan mudah.</p>
            <div className="flex flex-wrap gap-x-6 mt-4">
              <Link prefetch={false} href="/portfolio" className="text-link">Lihat karyaku <ArrowUpRight /></Link>
              <Link prefetch={false} href="/services" className="text-link">Cara aku bisa membantu <ArrowUpRight /></Link>
            </div>
          </div>
        </section>

        <section className="bio-path">
          {experiences.length > 0 && (
            <div>
              <h2><Link prefetch={false} href="/experience">Pengalaman <ArrowUpRight /></Link></h2>
              {experiences.map(exp => (
                <div className="bio-stop" key={exp.id}>
                  <Period start={exp.startDate} end={exp.endDate} current={exp.current} />
                  <h3>{exp.position}</h3>
                  <p>{exp.company}</p>
                </div>
              ))}
              <Link prefetch={false} className="text-link" href="/experience">Lihat semua pengalaman <ArrowUpRight /></Link>
            </div>
          )}
          {educations.length > 0 && (
            <div>
              <h2><Link prefetch={false} href="/education">Pendidikan <ArrowUpRight /></Link></h2>
              {educations.slice(0, 2).map(edu => (
                <div key={edu.id} className="bio-stop">
                  <Period start={edu.startDate} end={edu.endDate} current={edu.current} />
                  <h3>{[edu.degree, edu.field].filter(Boolean).join(" · ")}</h3>
                  <p>{edu.institution}</p>
                </div>
              ))}
              <Link prefetch={false} className="text-link" href="/education">Lihat semua pendidikan <ArrowUpRight /></Link>
            </div>
          )}
        </section>

        <section className="bio-details">
          <div>
            <h2>Kenal lebih dekat</h2>
            {settings.owner_email && <a href={`mailto:${settings.owner_email}`}>{settings.owner_email}</a>}
            {settings.owner_phone && <a href={`tel:${settings.owner_phone.replace(/[^+0-9]/g, "")}`}>{settings.owner_phone}</a>}
          </div>
          <div>
            {[
              ["Bidang yang aku tekuni", professionParts.join(" · ")],
              ["Tentang pekerjaanku", description],
              ["Visi", vision], ["Misi", mission], ["Nilai yang aku pegang", values.join(" · ")],
              ["Di luar pekerjaan", hobbies.join(" · ")], ["Bahasa", languages.join(" · ")],
            ].filter(([, text]) => text).map(([label, text]) => (
              <details key={label}>
                <summary>{label} <ChevronDown size={18} /></summary>
                <p>{text}</p>
              </details>
            ))}
          </div>
        </section>
        <NextStep title="Mau bekerja sama?" href="/contact" label="Ceritakan idemu" secondary={["/contact?topik=cv#pesan", "Minta CV"]} />
      </div>
    </div>
  );
}
