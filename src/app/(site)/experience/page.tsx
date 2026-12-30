import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { getBaseUrl } from "@/lib/server-site-config";
import { SITE_URL } from "@/lib/site-config";
import { safeJsonLd } from "@/lib/utils";
import { pageMetadata } from "@/lib/page-metadata";
import { NextStep, ProfileNav, TimelineEntry } from "@/components/profile-sections";

export const metadata = pageMetadata(
  "/experience",
  "Pengalaman kerja",
  "Lihat peran, tanggung jawab, dan pengalaman kerja Maulana Ihsan Rohim di bidang kreatif dan digital.",
);

const typeLabels: Record<string, string> = {
  FULL_TIME: "Penuh waktu", PART_TIME: "Paruh waktu", CONTRACT: "Kontrak",
  INTERNSHIP: "Magang", FREELANCE: "Lepas",
};

export default async function ExperiencePage() {
  const [experiences, settings] = await Promise.all([
    db.experience.findMany({
      orderBy: [{ order: "asc" }, { startDate: "desc" }],
    }),
    getSettings(),
  ]);
  const ownerName = settings.owner_name || "Maulana Ihsan Rohim";
  const experienceUrl = (await getBaseUrl()) + "/experience";
  const experienceJsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    name: "Jejak Profesional — Pengalaman Maulana Ihsan Rohim",
    url: experienceUrl,
    inLanguage: "id-ID",
    mainEntity: {
      "@type": "Person",
      name: ownerName,
      url: SITE_URL,
      worksFor: experiences.filter(e => e.current).map((e) => ({
        "@type": "Organization",
        name: e.company,
        ...(e.location ? { address: e.location } : {}),
      })),
    },
  };

  return (
    <div className="section-pad profile-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(experienceJsonLd) }} />
      <ProfileNav active="/experience" />
      <div className="chapter-heading">
        <h1>Pengalaman <em>kerja</em></h1>
        <p>Di balik foto, video, dan akun media sosial yang aku kelola, ada tim dan klien yang bekerja bersamaku.</p>
      </div>
      {experiences.length ? (
        <ol className="profile-timeline">
          {experiences.map(exp => {
            const tools = exp.technologies?.split(",").map(t => t.trim()).filter(Boolean);
            return (
              <TimelineEntry key={exp.id} organization={exp.company} title={exp.position} kind={typeLabels[exp.type] || exp.type}
                location={exp.location} logo={exp.logo} description={exp.description}
                startDate={exp.startDate} endDate={exp.endDate} current={exp.current}>
                {tools && tools.length > 0 && (
                  <ul className="tag-list" aria-label="Keahlian dan alat">
                    {tools.map((t, i) => <li key={i}>{t}</li>)}
                  </ul>
                )}
              </TimelineEntry>
            );
          })}
        </ol>
      ) : <p>Belum ada riwayat pekerjaan yang ditampilkan.</p>}
      <NextStep title="Lihat hasil kerjaku" href="/portfolio" label="Buka portofolio" secondary={["/contact", "Hubungi aku"]} />
    </div>
  );
}
