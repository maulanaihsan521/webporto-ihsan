import { getSettings } from "@/lib/settings";
import { requireAdminSession } from "@/lib/admin-guard";
import { latestBlogCard } from "@/lib/page-metadata";
import { db } from "@/lib/db";
import { SeoManager } from "./seo-manager";

export const metadata = { title: "SEO" };

export default async function AdminSeoPage() {
  await requireAdminSession();

  const [settings, blogCard, certificates] = await Promise.all([
    getSettings(), latestBlogCard(),
    db.certificate.findMany({select:{id:true,title:true,imageUrl:true,description:true,issuer:true}}),
  ]);

  return <SeoManager settings={settings} blogCard={blogCard} certificates={certificates} />;
}
