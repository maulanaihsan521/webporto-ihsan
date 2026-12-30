import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { getBaseUrl } from "@/lib/server-site-config";
import { SITE_URL } from "@/lib/site-config";
import { safeJsonLd } from "@/lib/utils";
import { pageMetadata } from "@/lib/page-metadata";
import { NextStep, ProfileNav, TimelineEntry } from "@/components/profile-sections";

export const metadata = pageMetadata(
  "/education",
  "Pendidikan",
  "Perjalanan pendidikan Maulana Ihsan Rohim, dari bidang yang dipelajari hingga pengalaman selama studi.",
);

export default async function EducationPage() {
  const [educations, settings] = await Promise.all([
    db.education.findMany({
      orderBy: [{ order: "asc" }, { startDate: "desc" }],
    }),
    getSettings(),
  ]);
  const ownerName = settings.owner_name || "Maulana Ihsan Rohim";
  const educationUrl = (await getBaseUrl()) + "/education";
  const educationJsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    name: "Jejak Akademik — Pendidikan Maulana Ihsan Rohim",
    url: educationUrl,
    inLanguage: "id-ID",
    mainEntity: {
      "@type": "Person",
      name: ownerName,
      url: SITE_URL,
      alumniOf: educations.filter(e => !e.current).map((e) => ({
        "@type": "EducationalOrganization",
        name: e.institution,
      })),
    },
  };

  return (
    <div className="section-pad profile-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(educationJsonLd) }} />
      <ProfileNav active="/education" />
      <div className="chapter-heading">
        <h1>Riwayat <em>pendidikan</em></h1>
        <p>Aku mulai belajar fotografi dan desain di jurusan Multimedia, lalu mendalami pengembangan sistem dan analisis data di bangku kuliah.</p>
      </div>
      {educations.length ? (
        <ol className="profile-timeline">
          {educations.map(edu => {
            const achievements = edu.achievements?.split(",").map(a => a.trim()).filter(Boolean);
            return (
              <TimelineEntry key={edu.id} organization={edu.institution} title={[edu.degree, edu.field].filter(Boolean).join(" · ")}
                logo={edu.logo} description={edu.description}
                startDate={edu.startDate} endDate={edu.endDate} current={edu.current}>
                {(edu.grade || edu.organization) && (
                  <dl className="study-notes">
                    {edu.grade && <div><dt>Nilai</dt><dd>{edu.grade.replace(/(\d)\.(\d)/, "$1,$2")}</dd></div>}
                    {edu.organization && <div><dt>Organisasi</dt><dd>{edu.organization}</dd></div>}
                  </dl>
                )}
                {achievements && achievements.length > 0 && (
                  <ul className="tag-list" aria-label="Pencapaian">
                    {achievements.map((a, i) => <li key={i}>{a}</li>)}
                  </ul>
                )}
              </TimelineEntry>
            );
          })}
        </ol>
      ) : <p>Belum ada riwayat pendidikan yang ditampilkan.</p>}
      <NextStep title="Belajar di luar kelas" href="/certificates" label="Lihat sertifikat" secondary={["/experience", "Pengalaman kerja"]} />
    </div>
  );
}
