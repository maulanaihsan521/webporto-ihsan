"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MailCheck, MailX, Trash2, Download, Mail, Users } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/admin/data-table";
import { submitChange } from "@/components/admin/submit-change";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { DeleteConfirm } from "@/components/admin/delete-confirm";
import { toast } from "sonner";
import { formatDate, formatNumber } from "@/lib/utils";

interface Subscriber {
  id: string;
  email: string;
  active: boolean;
  createdAt: string;
}

export function NewsletterManager({ data }: { data: Subscriber[] }) {
  const router = useRouter();
  const [changing, setChanging] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "active" | "inactive">("all");

  const filtered = data.filter((s) => {
    if (filter === "active" && !s.active) return false;
    if (filter === "inactive" && s.active) return false;
    return true;
  });

  const activeCount = data.filter((s) => s.active).length;
  const inactiveCount = data.length - activeCount;

  const toggleActive = async (id: string, active: boolean) => {
    if (changing) return;
    setChanging(id);
    try {
      await submitChange("/api/admin/newsletter", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, active }),
      }, active ? "Langganan diaktifkan" : "Langganan dinonaktifkan");
      router.refresh();
    } catch {
      // The switch remains controlled by the last saved state.
    } finally {
      setChanging(null);
    }
  };

  const deleteSub = async (id: string) => {
    await submitChange("/api/admin/newsletter?id=" + encodeURIComponent(id), { method: "DELETE" }, "Pelanggan dihapus");
    router.refresh();
  };

  const exportEmails = () => {
    const emails = data.filter((s) => s.active).map((s) => s.email).join("\n");
    const blob = new Blob([emails], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    // WIB: nama file pakai tanggal Jakarta (en-CA → format YYYY-MM-DD)
    a.download = `newsletter-subscribers-${new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" })}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Email diekspor");
  };

  const clearInactive = async () => {
    await submitChange("/api/admin/newsletter?scope=inactive", { method: "DELETE" }, "Pelanggan tidak aktif dihapus");
    router.refresh();
  };

  return (
    <div>
      <AdminPageHeader
        title="Buletin"
        description="Kelola pelanggan dan ekspor alamat email yang aktif."
        icon={Mail}
        action={
          <Button onClick={exportEmails} disabled={!activeCount} variant="outline" className="rounded-xl">
            <Download className="size-4" /> Ekspor email
          </Button>
        }
      />

      <div className="studio-totals grid grid-cols-3 gap-2 sm:gap-4 mb-6">
        <Card className="rounded-2xl p-5 glass">
          <div className="size-10 rounded-xl bg-emerald-500/15 flex items-center justify-center text-emerald-600 mb-3">
            <MailCheck className="size-5" />
          </div>
          <div className="text-3xl font-bold">{formatNumber(activeCount)}</div>
          <p className="text-xs text-muted-foreground mt-0.5">Aktif</p>
        </Card>
        <Card className="rounded-2xl p-5 glass">
          <div className="size-10 rounded-xl bg-rose-500/15 flex items-center justify-center text-rose-600 mb-3">
            <MailX className="size-5" />
          </div>
          <div className="text-3xl font-bold">{formatNumber(inactiveCount)}</div>
          <p className="text-xs text-muted-foreground mt-0.5">Tidak aktif</p>
        </Card>
        <Card className="rounded-2xl p-5 glass">
          <div className="size-10 rounded-xl bg-primary/15 flex items-center justify-center text-primary mb-3">
            <Users className="size-5" />
          </div>
          <div className="text-3xl font-bold">{formatNumber(data.length)}</div>
          <p className="text-xs text-muted-foreground mt-0.5">Total</p>
        </Card>
      </div>

      <div className="flex flex-col sm:flex-row flex-wrap gap-3 mb-4">
        <div className="flex flex-wrap gap-1">
          {(["all", "active", "inactive"] as const).map((f) => (
            <Button
              key={f}
              aria-pressed={filter === f}
              variant={filter === f ? "default" : "outline"}
              size="sm"
              className="rounded-xl capitalize"
              onClick={() => setFilter(f)}
            >
              {f === "all" ? "Semua" : f === "active" ? "Aktif" : "Tidak Aktif"}
            </Button>
          ))}
        </div>
        {inactiveCount > 0 && (
          <DeleteConfirm
            onConfirm={clearInactive}
            title="Hapus semua pelanggan tidak aktif?"
            description={`${inactiveCount} pelanggan tidak aktif akan dihapus permanen.`}
            trigger={
              <Button variant="outline" size="sm" className="rounded-xl text-destructive sm:ml-auto">
                <Trash2 className="size-3.5" /> Hapus yang tidak aktif
              </Button>
            }
          />
        )}
      </div>

      <DataTable
        key={filter}
        data={filtered}
        searchKeys={["email"]}
        searchPlaceholder="Cari email"
        emptyMessage={data.length ? "Tidak ada pelanggan yang cocok." : "Belum ada pelanggan."}
        columns={[
          { key: "email", header: "Email", sortable: true, render: row => (
            <span className="font-medium [overflow-wrap:anywhere]">{row.email}</span>
          ) },
          { key: "active", header: "Status", render: row => (
            <Badge className={row.active ? "bg-emerald-500/15 text-emerald-600" : "bg-muted text-muted-foreground"}>
              {row.active ? "Aktif" : "Tidak aktif"}
            </Badge>
          ) },
          { key: "createdAt", header: "Bergabung", sortable: true, render: row => formatDate(row.createdAt) },
        ]}
        actions={row => (
          <div className="flex items-center gap-3">
            <Switch aria-label={`Langganan ${row.email}`} disabled={!!changing} checked={row.active}
              onCheckedChange={value => toggleActive(row.id, value)} />
            <DeleteConfirm
              onConfirm={() => deleteSub(row.id)}
              title="Hapus pelanggan?"
              description={`Email ${row.email} akan dihapus permanen.`}
              trigger={<Button aria-label={`Hapus pelanggan ${row.email}`} size="icon" variant="ghost"
                className="size-10 text-destructive"><Trash2 className="size-4" /></Button>}
            />
          </div>
        )}
      />
    </div>
  );
}
