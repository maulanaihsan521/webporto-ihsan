import Link from "next/link";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface DocumentProps {
  title: string;
  emphasis: string;
  updated: Date;
  items: { id: string; label: string }[];
  related: [string, string];
  children: React.ReactNode;
}

export function SiteDocument({ title, emphasis, updated, items, related, children }: DocumentProps) {
  const links = (
    <ol>
      {items.map(({ id, label }, index) => (
        <li key={id}><a href={`#${id}`}><span>{index + 1}</span>{label}</a></li>
      ))}
    </ol>
  );

  return (
    <article className="section-pad profile-page site-document">
      <div className="chapter-heading">
        <h1>{title} <em>{emphasis}</em></h1>
        <p>Terakhir diperbarui <time dateTime={updated.toISOString().slice(0, 10)}>{formatDate(updated)}</time></p>
      </div>
      <div className="document-layout">
        <nav aria-label="Daftar isi" className="document-index">
          <details className="lg:hidden">
            <summary>Daftar isi <ChevronDown size={18} /></summary>
            {links}
          </details>
          <div className="hidden lg:block"><strong>Daftar isi</strong>{links}</div>
        </nav>
        <div>
          <div className="prose-content">{children}</div>
          <nav className="flex items-center flex-wrap justify-between gap-4 mt-10 pt-6 border-t" aria-label="Tautan terkait">
            <Link prefetch={false} href={related[0]} className="text-link">{related[1]} <ArrowUpRight /></Link>
            <Link prefetch={false} href="/contact" className="text-link">Hubungi aku <ArrowUpRight /></Link>
          </nav>
        </div>
      </div>
    </article>
  );
}
