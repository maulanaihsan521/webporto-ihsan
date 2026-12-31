import "@/styles/studio.css";
import { getSession } from "@/lib/auth";
import { AdminShell } from "@/components/admin/admin-shell";

// Halaman admin tidak boleh diindeks mesin pencari (berisi UI internal),
// dan tab browser diberi judul jelas — sebelumnya mewarisi title homepage.
// (default sengaja pendek: template root layout melengkapinya jadi
// "Admin | Maulana Ihsan Rohim")
export const metadata = {
  title: { default: "Admin", template: "%s — Admin" },
  alternates: null,
  openGraph: null,
  twitter: null,
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (session?.role !== "ADMIN") return children;
  return <AdminShell user={session}>{children}</AdminShell>;
}
