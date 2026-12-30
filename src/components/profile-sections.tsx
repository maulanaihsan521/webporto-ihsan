import Link from "next/link";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { formatDate, getInitials } from "@/lib/utils";
import { getParentLogo } from "@/lib/company-logos";
import { CompanyLogoPair } from "@/components/company-logo-pair";
import { OptimizedImage } from "@/components/optimized-image";

const pages = [
  ["/about", "Profil"], ["/experience", "Pengalaman"], ["/education", "Pendidikan"],
  ["/skills", "Keahlian"], ["/certificates", "Sertifikat"],
];

export function ProfileNav({ active }: { active: string }) {
  return (
    <nav aria-label="Profil dan perjalanan" className="profile-nav">
      {pages.map(([path, label]) => (
        <Link key={path} href={path} prefetch={false} aria-current={path === active ? "page" : undefined}>
          {label}
        </Link>
      ))}
    </nav>
  );
}

export function NextStep({ title, href, label, secondary }: {
  title: string;
  href: string;
  label: string;
  secondary?: [string, string];
}) {
  return (
    <section className="next-step">
      <h2>{title}</h2>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <Link href={href} prefetch={false} className="contact-link inline-flex items-center gap-2 min-h-12">
          {label} <ArrowUpRight size={17} />
        </Link>
        {secondary && <Link prefetch={false} href={secondary[0]} className="text-link">{secondary[1]} <ArrowUpRight /></Link>}
      </div>
    </section>
  );
}

export function Period({ start, end, current }: { start: Date; end: Date | null; current: boolean }) {
  const options = { month: "short", year: "numeric" } as const;
  return (
    <span className="period">
      <time dateTime={start.toISOString()}>{formatDate(start, options)}</time>
      {current ? " – sekarang" : end && <> – <time dateTime={end.toISOString()}>{formatDate(end, options)}</time></>}
    </span>
  );
}

type EntryProps = {
  organization: string;
  logo: string | null;
  startDate: Date;
  endDate: Date | null;
  current: boolean;
  title: string;
  kind?: string;
  location?: string | null;
  description: string | null;
  children?: React.ReactNode;
};

export function TimelineEntry({
  organization, title, logo, startDate, endDate, current, description, kind, location, children,
}: EntryProps) {
  const parent = kind && getParentLogo(organization);
  const copy = description?.trim() ?? "";
  const cut = copy.length > 275 ? copy.search(/[.!?](?=\s)/) : -1;
  const split = cut > 50 && cut < copy.length - 50;
  return (
    <li>
      <div className="timeline-when">
        <Period start={startDate} end={endDate} current={current} />
        {kind && <span className="text-sm text-muted-foreground">{kind}</span>}
      </div>
      <article className="timeline-item">
        <div className="flex items-start gap-4">
          {logo && parent ? (
            <CompanyLogoPair logo={logo} company={organization} parent={parent} size={32} variant="inline" className="shrink-0" />
          ) : (
            <div className={logo ? "timeline-logo bg-white" : "timeline-logo bg-accent"}>
              {logo ? <OptimizedImage src={logo} sizes="48px" alt="" className="object-contain p-1.5" />
                : getInitials(organization)}
            </div>
          )}
          <div>
            <h2>{title}</h2>
            <p className="mt-1 font-semibold">{organization}{location && <span className="font-normal text-muted-foreground"> · {location}</span>}</p>
          </div>
        </div>
        {copy && <p className="timeline-copy">{split ? copy.slice(0, cut + 1) : copy}</p>}
        {split && (
          <details className="mt-1">
            <summary className="text-link cursor-pointer text-sm">
              <span>Selengkapnya</span><span>Ringkas</span> <ChevronDown />
            </summary>
            <p className="timeline-copy mt-0">{copy.slice(cut + 1).trim()}</p>
          </details>
        )}
        {children}
      </article>
    </li>
  );
}
