"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Search, Save, Loader2, Globe, FileText, ExternalLink, Image as ImageIcon,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AdminPageHeader } from "@/components/admin/page-header";
import { SharePreview } from "@/components/admin/share-preview";
import { shareArtwork, sharePages } from "@/lib/share-pages";
import { cn } from "@/lib/utils";
import { SITE_CONFIG, SITE_URL } from "@/lib/site-config";
import { toast } from "sonner";

type Settings = Record<string, string>;

type Certificate = {id: string; title: string; issuer: string; description: string | null; imageUrl: string | null};

export function SeoManager({ settings, blogCard, certificates }: {
  settings: Settings; blogCard: string; certificates: Certificate[];
}) {
  const [path, setPath] = useState("/");
  const cert = certificates.find(c => path === "/certificates/" + c.id);
  const key = path === "/" ? "seo_og_image" : "seo_card" + path;
  const router = useRouter();
  const [form, setForm] = useState<Settings>({
    ...Object.fromEntries(Object.entries(settings).filter(([k]) => k.startsWith("seo_card/"))),
    seo_meta_title: settings.seo_meta_title || "",
    seo_meta_description: settings.seo_meta_description || "",
    seo_meta_keywords: settings.seo_meta_keywords || "",
    seo_og_image: settings.seo_og_image || "",
    seo_og_title: settings.seo_og_title || "",
    seo_og_description: settings.seo_og_description || "",
    seo_canonical_url: settings.seo_canonical_url || "",
    seo_google_verification: settings.seo_google_verification || "",
    seo_twitter_handle: settings.seo_twitter_handle || "",
  });
  const [loading, setLoading] = useState(false);

  const update = (key: string, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
  };

  const titleCount = form.seo_meta_title.length;
  const descCount = form.seo_meta_description.length;

  const titleColor =
    titleCount === 0 ? "text-muted-foreground" :
    titleCount <= 60 ? "text-emerald-600" :
    titleCount <= 70 ? "text-amber-600" : "text-rose-600";

  const descColor =
    descCount === 0 ? "text-muted-foreground" :
    descCount <= 160 ? "text-emerald-600" :
    descCount <= 180 ? "text-amber-600" : "text-rose-600";

  const handleSave = async () => {
    setLoading(true);
    try {
      const items = Object.entries(form).map(([key, value]) => ({
        key,
        value,
        group: "SEO",
        type: "TEXT",
      }));
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error || "Gagal menyimpan");
      }
      toast.success("Pengaturan SEO disimpan");
      router.refresh();
    } catch (e: any) {
      toast.error(e?.message || "Gagal menyimpan");
    } finally {
      setLoading(false);
    }
  };

  const serpTitle = form.seo_meta_title || "Maulana Ihsan Rohim · Portfolio & CMS";
  const serpDesc = form.seo_meta_description || "Portfolio, blog, dan layanan digital marketing dari Maulana Ihsan Rohim.";
  const serpUrl = SITE_URL.replace(/^https?:\/\//, "").replace(/\/$/, "");

  return (
    <div>
      <AdminPageHeader
        title="Pengaturan SEO"
        description="Optimasi mesin pencari untuk situs Anda"
        icon={Search}
        action={
          <Button onClick={handleSave} disabled={loading}>
            {loading ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            Simpan
          </Button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* LEFT: form */}
        <div className="space-y-4">
          <Card className="glass rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b">
              <div className="size-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                <FileText className="size-4" />
              </div>
              <h2 className="font-semibold">Meta Tags</h2>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="seo-title">Meta Title</Label>
                <span className={cn("text-xs font-medium", titleColor)}>{titleCount} / 60</span>
              </div>
              <Input
                id="seo-title"
                value={form.seo_meta_title}
                onChange={(e) => update("seo_meta_title", e.target.value)}
                placeholder="Maulana Ihsan Rohim · Portfolio & CMS"
                maxLength={100}
                className="rounded-lg"
              />
              <p className="text-[11px] text-muted-foreground">Optimal: 50-60 karakter.</p>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="seo-desc">Meta Description</Label>
                <span className={cn("text-xs font-medium", descColor)}>{descCount} / 160</span>
              </div>
              <Textarea
                id="seo-desc"
                value={form.seo_meta_description}
                onChange={(e) => update("seo_meta_description", e.target.value)}
                placeholder="Deskripsi singkat untuk mesin pencari..."
                maxLength={250}
                className="rounded-lg min-h-[90px]"
              />
              <p className="text-[11px] text-muted-foreground">Optimal: 150-160 karakter.</p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="seo-keywords">Meta Keywords</Label>
              <Input
                id="seo-keywords"
                value={form.seo_meta_keywords}
                onChange={(e) => update("seo_meta_keywords", e.target.value)}
                placeholder="portfolio, digital marketing, content creator"
                className="rounded-lg"
              />
              <p className="text-[11px] text-muted-foreground">Pisahkan dengan koma.</p>
            </div>
          </Card>

          <Card className="glass rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b">
              <div className="size-8 rounded-lg bg-violet-500/10 flex items-center justify-center text-violet-500">
                <ImageIcon className="size-4" />
              </div>
              <h2 className="font-semibold">Open Graph</h2>
            </div>

            <p className="text-xs text-muted-foreground">Judul dan deskripsi beranda. Atur gambar di bagian Pratinjau tautan.</p>

            <div className="space-y-1.5">
              <Label htmlFor="og-title">OG Title</Label>
              <Input
                id="og-title"
                value={form.seo_og_title}
                onChange={(e) => update("seo_og_title", e.target.value)}
                placeholder="Judul untuk preview sosial media"
                className="rounded-lg"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="og-desc">OG Description</Label>
              <Textarea
                id="og-desc"
                value={form.seo_og_description}
                onChange={(e) => update("seo_og_description", e.target.value)}
                placeholder="Deskripsi untuk preview sosial media"
                className="rounded-lg min-h-[70px]"
              />
            </div>
          </Card>

          <Card className="glass rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b">
              <div className="size-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-500">
                <Sparkles className="size-4" />
              </div>
              <h2 className="font-semibold">Pengaturan lanjutan</h2>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="canonical">Canonical URL Override</Label>
              <Input
                id="canonical"
                value={form.seo_canonical_url}
                onChange={(e) => update("seo_canonical_url", e.target.value)}
                placeholder={SITE_URL}
                className="rounded-lg"
              />
              <p className="text-[11px] text-muted-foreground">
                Kosongkan untuk menggunakan URL default ({SITE_URL})
              </p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="gsc">Google Search Console Verification</Label>
              <Input
                id="gsc"
                value={form.seo_google_verification}
                onChange={(e) => update("seo_google_verification", e.target.value)}
                placeholder="contoh: AbCdEfGhIjKlMnOpQrStUvWxYz1234567890abc"
                className="rounded-lg"
              />
              <p className="text-[11px] text-muted-foreground">
                Kode verifikasi dari Google Search Console (content attribute).
              </p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="twitter">Twitter/X Handle</Label>
              <Input
                id="twitter"
                value={form.seo_twitter_handle}
                onChange={(e) => update("seo_twitter_handle", e.target.value)}
                placeholder="@maulanaihsan"
                className="rounded-lg"
              />
              <p className="text-[11px] text-muted-foreground">
                Untuk Twitter Card metadata (twitter:site).
              </p>
            </div>
          </Card>
        </div>

        {/* RIGHT: previews + info */}
        <div className="space-y-4">
          <Card className="glass rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b">
              <div className="size-8 rounded-lg bg-teal-500/10 flex items-center justify-center text-teal-500">
                <Globe className="size-4" />
              </div>
              <h2 className="font-semibold">Google SERP Preview</h2>
            </div>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 rounded-xl bg-white border"
            >
              <div className="flex items-center gap-2 mb-1">
                <div className="size-7 rounded-full bg-amber-400 flex items-center justify-center text-neutral-950 text-[10px] font-bold">
                  MI
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-gray-700 truncate">Maulana Ihsan Rohim</p>
                  <p className="text-[11px] text-emerald-700 truncate">{serpUrl} ›</p>
                </div>
              </div>
              <h3 className="text-lg text-blue-700 hover:underline cursor-pointer truncate mt-1">
                {serpTitle}
              </h3>
              <p className="text-sm text-gray-600 mt-0.5 line-clamp-2">{serpDesc}</p>
            </motion.div>
            <p className="text-[11px] text-muted-foreground">
              Begini tampilan situs Anda di hasil pencarian Google.
            </p>
          </Card>

          <Card className="glass rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b">
              <div className="size-8 rounded-lg bg-violet-500/10 flex items-center justify-center text-violet-500">
                <ImageIcon className="size-4" />
              </div>
              <h2 className="font-semibold">Pratinjau tautan</h2>
            </div>
            <label className="block text-sm">Halaman
              <select value={path} onChange={e => setPath(e.target.value)}
                className="mt-2 block w-full min-w-0 max-w-full rounded-lg border bg-background p-2">
                <option value="/">Beranda</option>
                {Object.entries(sharePages).map(([url, page]) =>
                  <option key={url} value={url}>{page.title}</option>)}
                <optgroup label="Detail sertifikat">
                  {certificates.map(c => <option key={c.id} value={"/certificates/" + c.id}>{c.title}</option>)}
                </optgroup>
              </select>
            </label>
            <SharePreview key={path} home={path === "/"}
              value={form[key] || ""} onChange={url => update(key, url)}
              source={cert?.imageUrl || ""}
              fallback={cert ? undefined : path === "/blog" ? blogCard : shareArtwork(path)}
              title={cert?.title || sharePages[path]?.title || form.seo_og_title || form.seo_meta_title || SITE_CONFIG.fullTitle}
              description={cert ? cert.description || cert.issuer : sharePages[path]?.description || form.seo_og_description || form.seo_meta_description || SITE_CONFIG.description}
            />
            <p className="text-xs text-muted-foreground">Untuk artikel dan karya, buka formulir edit konten masing-masing. Simpan untuk menerapkan perubahan.</p>
          </Card>

          <Card className="glass rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 pb-3 border-b">
              <div className="size-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                <Sparkles className="size-4" />
              </div>
              <h2 className="font-semibold">Index Files</h2>
            </div>
            <div className="space-y-2">
              <a
                href="/robots.txt"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-2.5 rounded-lg hover:bg-accent transition-colors group"
              >
                <div className="flex items-center gap-2">
                  <FileText className="size-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">robots.txt</p>
                    <p className="text-[11px] text-muted-foreground">Aturan crawling mesin pencari</p>
                  </div>
                </div>
                <ExternalLink className="size-3.5 text-muted-foreground group-hover:text-foreground" />
              </a>
              <a
                href="/sitemap.xml"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-2.5 rounded-lg hover:bg-accent transition-colors group"
              >
                <div className="flex items-center gap-2">
                  <FileText className="size-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">sitemap.xml</p>
                    <p className="text-[11px] text-muted-foreground">Peta situs untuk SEO</p>
                  </div>
                </div>
                <ExternalLink className="size-3.5 text-muted-foreground group-hover:text-foreground" />
              </a>
              <a
                href="/sitemap"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-2.5 rounded-lg hover:bg-accent transition-colors group"
              >
                <div className="flex items-center gap-2">
                  <Globe className="size-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Peta Situs (HTML)</p>
                    <p className="text-[11px] text-muted-foreground">Daftar semua halaman</p>
                  </div>
                </div>
                <ExternalLink className="size-3.5 text-muted-foreground group-hover:text-foreground" />
              </a>
              <a
                href={`https://search.google.com/test/rich-results?url=${encodeURIComponent(SITE_URL)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-2.5 rounded-lg hover:bg-accent transition-colors group"
              >
                <div className="flex items-center gap-2">
                  <Search className="size-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Google Rich Results Test</p>
                    <p className="text-[11px] text-muted-foreground">Validasi JSON-LD & structured data</p>
                  </div>
                </div>
                <ExternalLink className="size-3.5 text-muted-foreground group-hover:text-foreground" />
              </a>
            </div>
            <div className="pt-2 mt-1 border-t">
              <Badge variant="outline" className="text-[10px]">
                Pengaturan ini diterapkan di metadata root layout
              </Badge>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
