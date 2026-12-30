import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getSettings, isMarketEnabled } from "@/lib/settings";
import { siteDirectory } from "@/lib/site-directory";

export const metadata = {
  title: { absolute: "Peta situs | Maulana Ihsan Rohim" },
  description: "Jelajahi profil, portofolio, tulisan, dan layanan Maulana Ihsan Rohim.",
  alternates: { canonical: "/sitemap" },
  robots: { index: false, follow: true },
};

export default async function SitemapPage() {
  const groups = siteDirectory(isMarketEnabled(await getSettings()));
  return (
    <div className="section-pad profile-page">
      <div className="chapter-heading">
        <h1>Peta <em>situs</em></h1>
        <p>Semua halaman utama di satu tempat. Untuk menemukan proyek atau artikel tertentu, <Link href="/search" prefetch={false} className="text-primary underline underline-offset-4">coba pencarian</Link>.</p>
      </div>
      <div className="directory-grid">
        {groups.map(group => (
          <section key={group.title}>
            <h2>{group.title}</h2>
            <ul>
              {group.items.map(({ title, href, icon: Icon, description }) => (
                <li key={href}>
                  <Link href={href} prefetch={false} className="directory-entry">
                    <Icon size={22} className="text-primary" aria-hidden />
                    <div><strong>{title}</strong><p>{description}</p></div>
                    <ArrowUpRight aria-hidden size={18} />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
