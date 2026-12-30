import { db } from "@/lib/db";
import { SITE_URL } from "@/lib/site-config";
import { getBaseUrl } from "@/lib/server-site-config";
import { ProfileNav, NextStep } from "@/components/profile-sections";
import { SkillFilter } from "./skill-filter";
import { pageMetadata } from "@/lib/page-metadata";
import { safeJsonLd } from "@/lib/utils";

export const metadata = pageMetadata(
  "/skills",
  "Keahlian dan alat",
  "Kenali keahlian dan alat yang kugunakan untuk membangun website, mengolah foto dan video, serta menjalankan pemasaran digital.",
);

export default async function SkillsPage() {
  const skills = await db.skill.findMany({
    orderBy: { order: "asc" },
    select: { id: true, name: true, category: true, percentage: true, level: true, description: true, featured: true },
  });
  const skillsUrl = `${await getBaseUrl()}/skills`;
  const skillsJsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    name: "Keahlian Maulana Ihsan Rohim",
    url: skillsUrl,
    inLanguage: "id-ID",
    mainEntity: {
      "@type": "Person",
      name: "Maulana Ihsan Rohim",
      url: SITE_URL,
      knowsAbout: Array.from(new Set(skills.flatMap(s => [s.name, s.category]))),
    },
  };

  return (
    <div className="section-pad profile-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(skillsJsonLd) }} />
      <ProfileNav active="/skills" />
      <div className="chapter-heading">
        <h1>Keahlian <em>dan alat</em></h1>
        <p>Buka tiap bidang untuk melihat alat yang aku gunakan, dari persiapan pemotretan sampai peluncuran website. Persentase ini penilaian pribadiku.</p>
      </div>
      <SkillFilter skills={skills} />
      <NextStep title="Ingin lihat contohnya?" href="/portfolio" label="Lihat karya" secondary={["/services", "Layanan"]} />
    </div>
  );
}
