import Link from "next/link";
import { MissingPage } from "@/components/missing-page";

export default function NotFound() {
  return (
    <main className="min-h-dvh p-4">
      <Link href="/" prefetch={false} className="wordmark mx-auto block w-fit" aria-label="Ihsan — Beranda">ihsan<span>.</span></Link>
      <MissingPage />
    </main>
  );
}
