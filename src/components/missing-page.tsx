import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";

export function MissingPage() {
  return (
    <div className="max-w-xl mx-auto py-14 sm:py-24 px-5 text-center">
      <div className="text-primary font-bold tracking-widest mb-3">404</div>
      <h1 className="font-extrabold text-4xl sm:text-5xl tracking-tight">
        Halaman ini tidak ditemukan
      </h1>
      <p className="mt-5 text-muted-foreground">Cek alamatnya atau cari karya, artikel, dan foto di sini.</p>
      <form action="/search" role="search" className="site-search mt-7">
        <Search size={18} />
        <input type="search" name="q" aria-label="Cari di situs" placeholder="Cari di situs" />
        <button type="submit" className="contact-link flex items-center min-h-11">Cari <ArrowRight size={16} /></button>
      </form>
      <nav aria-label="Halaman lain" className="flex items-center justify-center flex-wrap gap-x-6">
        {[["/", "Beranda"], ["/portfolio", "Karya"], ["/blog", "Blog"], ["/contact", "Kontak"]].map(([href, label]) =>
          <Link key={href} href={href} prefetch={false} className="text-link">{label}</Link>
        )}
      </nav>
    </div>
  );
}
