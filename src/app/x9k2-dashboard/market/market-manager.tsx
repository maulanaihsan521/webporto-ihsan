"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { TrendingUp, Plus, Pencil, Trash2 } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { DataTable } from "@/components/admin/data-table";
import { DeleteConfirm } from "@/components/admin/delete-confirm";
import { submitChange } from "@/components/admin/submit-change";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface Asset {
  id: string;
  symbol: string;
  name: string;
  type: string;
  notes: string | null;
}
interface Watch extends Asset { targetPrice: string | null }
interface Holding extends Asset { quantity: number; buyPrice: number; currentPrice: number }
type Section = "watchlist" | "holdings";
type Entry = Watch | Holding;

const price = new Intl.NumberFormat("id-ID", { maximumSignificantDigits: 12 });
const numericFields = [
  ["quantity", "Jumlah"], ["buyPrice", "Harga beli"], ["currentPrice", "Harga saat ini"],
] as const;

function Profit({ item }: { item: Holding }) {
  const difference = item.currentPrice - item.buyPrice;
  const value = difference * item.quantity;
  const percent = item.buyPrice > 0 ? (difference / item.buyPrice * 100).toFixed(2).replace(".", ",") : null;
  return (
    <span className={value >= 0 ? "text-emerald-700 font-semibold" : "text-red-700 font-semibold"}>
      {value > 0 ? "+" : ""}{price.format(value)}{percent !== null && ` (${percent}%)`}
    </span>
  );
}

export function MarketManager({ watchlist, holdings }: { watchlist: Watch[]; holdings: Holding[] }) {
  const router = useRouter();
  const [tab, setTab] = useState<Section>("watchlist");
  const [editor, setEditor] = useState<{ section: Section; item?: Entry } | null>(null);
  const [saving, setSaving] = useState(false);
  const editing = editor?.item;
  const holding = editing && "quantity" in editing ? editing : undefined;
  const isHolding = editor?.section === "holdings";

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editor || saving) return;
    const fields = new FormData(event.currentTarget);
    const values = Object.fromEntries([...fields].map(([k, v]) => [k, String(v).trim()]));
    const body = isHolding
      ? { ...values, quantity: Number(values.quantity), buyPrice: Number(values.buyPrice), currentPrice: Number(values.currentPrice) }
      : values;
    setSaving(true);
    try {
      const path = "/api/admin/" + editor.section + (editing ? "/" + encodeURIComponent(editing.id) : "");
      await submitChange(path, {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }, "Data disimpan");
      setEditor(null);
      router.refresh();
    } catch {
      // Keep the form and the unsaved values available for retry.
    } finally {
      setSaving(false);
    }
  }

  function actions(section: Section, item: Entry) {
    return (
      <div className="flex gap-1">
        <Button size="icon" variant="ghost" aria-label={`Ubah ${item.symbol}`}
          onClick={() => setEditor({ section, item })}><Pencil /></Button>
        <DeleteConfirm
          title={`Hapus ${item.symbol}?`}
          onConfirm={async () => {
            await submitChange(`/api/admin/${section}/${encodeURIComponent(item.id)}`, { method: "DELETE" }, "Data dihapus");
            router.refresh();
          }}
          trigger={<Button size="icon" variant="ghost" className="text-destructive"
            aria-label={`Hapus ${item.symbol}`}><Trash2 /></Button>}
        />
      </div>
    );
  }

  return (
    <div>
      <AdminPageHeader
        title="Pasar finansial"
        description="Pantau simbol dan nilai aset yang kamu miliki."
        icon={TrendingUp}
        action={
          <Button onClick={() => setEditor({ section: tab })} className="rounded-xl">
            <Plus /> {tab === "watchlist" ? "Tambah simbol" : "Tambah aset"}
          </Button>
        }
      />
      <p className="mb-5 text-sm text-muted-foreground">
        Kelola artikel pasar di <Link className="text-primary underline" href="/x9k2-dashboard/blog">Blog</Link> dalam kategori Financial Market.
      </p>
      <Tabs value={tab} onValueChange={value => setTab(value === "holdings" ? "holdings" : "watchlist")}>
        <TabsList className="h-auto rounded-xl">
          <TabsTrigger value="watchlist">Pantauan ({watchlist.length})</TabsTrigger>
          <TabsTrigger value="holdings">Aset ({holdings.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="watchlist">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {watchlist.map(w => (
              <Card key={w.id} className="min-w-0 gap-3 rounded-2xl p-4 [overflow-wrap:anywhere]">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-bold">{w.symbol}</h2>
                    <p className="text-sm text-muted-foreground">{w.name}</p>
                  </div>
                  <Badge variant="secondary">{w.type}</Badge>
                </div>
                {w.targetPrice && <p className="text-sm">Target harga <strong>{w.targetPrice}</strong></p>}
                {w.notes && <p className="text-sm text-muted-foreground">{w.notes}</p>}
                {actions("watchlist", w)}
              </Card>
            ))}
            {!watchlist.length && <p className="col-span-full py-12 text-center text-sm text-muted-foreground">Belum ada simbol yang dipantau.</p>}
          </div>
        </TabsContent>
        <TabsContent value="holdings">
          <DataTable
            data={holdings}
            searchKeys={["symbol", "name"]}
            searchPlaceholder="Cari aset"
            columns={[
              { key: "symbol", header: "Simbol", sortable: true, render: item => (
                <div className="[overflow-wrap:anywhere]"><strong>{item.symbol}</strong><p>{item.name}</p></div>
              ) },
              { key: "type", header: "Jenis", sortable: true },
              ...numericFields.map(([key, header]) => ({
                key, header, sortable: true, render: (item: Holding) => price.format(item[key]),
              })),
              { key: "pnl", header: "Laba/rugi", render: item => <Profit item={item} /> },
            ]}
            actions={item => actions("holdings", item)}
          />
        </TabsContent>
      </Tabs>

      <Dialog open={!!editor} onOpenChange={open => { if (!open && !saving) setEditor(null); }}>
        <DialogContent showCloseButton={!saving}>
          <DialogHeader>
            <DialogTitle>{editing ? "Ubah" : "Tambah"} {isHolding ? "aset" : "simbol"}</DialogTitle>
            <DialogDescription>Isi informasi aset. Catatan dan target harga bersifat opsional.</DialogDescription>
          </DialogHeader>
          <form onSubmit={save} className="grid min-w-0 gap-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="market-symbol">Simbol</Label>
                <Input id="market-symbol" name="symbol" required pattern=".*\S.*" placeholder="BBCA.JK" defaultValue={editing?.symbol} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="market-type">Jenis</Label>
                <select id="market-type" className="h-10 w-full rounded-md border border-input bg-background px-3"
                  name="type" defaultValue={editing?.type || "STOCK"}>
                  <option value="STOCK">Saham</option>
                  <option value="CRYPTO">Kripto</option>
                  {!isHolding && <>
                    <option value="FOREX">Valuta asing</option>
                    <option value="INDEX">Indeks</option>
                    <option value="COMMODITY">Komoditas</option>
                  </>}
                </select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="market-name">Nama</Label>
              <Input id="market-name" name="name" required pattern=".*\S.*" defaultValue={editing?.name} />
            </div>
            {isHolding ? (
              <div className="grid gap-3 sm:grid-cols-3">
                {numericFields.map(([key, label]) => (
                  <div key={key} className="min-w-0 space-y-2">
                    <Label htmlFor={key}>{label}</Label>
                    <Input id={key} name={key} type="number" step="any" inputMode="decimal" required defaultValue={holding?.[key]} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                <Label htmlFor="market-target">Target harga</Label>
                <Input id="market-target" name="targetPrice" defaultValue={editing && "targetPrice" in editing ? editing.targetPrice ?? "" : ""} />
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="market-notes">Catatan</Label>
              <Textarea id="market-notes" name="notes" rows={2} defaultValue={editing?.notes ?? ""} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditor(null)} disabled={saving}>Batal</Button>
              <Button type="submit" disabled={saving}>{saving ? "Menyimpan…" : "Simpan"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
