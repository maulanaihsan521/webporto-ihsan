"use client";

import { useState } from "react";
import { ArrowUp, Briefcase, Camera, Check, Code2, TrendingUp, Video, Scissors } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";

const services = [
  { id: "digital-marketing", label: "Pemasaran digital", icon: TrendingUp, price: 5000000, unit: "kampanye" },
  { id: "social-media", label: "Pengelolaan media sosial", icon: Briefcase, price: 3000000, unit: "bulan" },
  { id: "photography", label: "Fotografi", icon: Camera, price: 1500000, unit: "sesi" },
  { id: "videography", label: "Produksi video", icon: Video, price: 5000000, unit: "proyek" },
  { id: "video-editing", label: "Penyuntingan video", icon: Scissors, price: 2000000, unit: "video" },
  { id: "web-development", label: "Pembuatan website", icon: Code2, price: 8000000, unit: "proyek" },
];

const scopes = [
  { label: "Dasar", multiplier: 1, note: "Kebutuhan sederhana" },
  { label: "Standar", multiplier: 1.5, note: "Penyesuaian dan revisi" },
  { label: "Premium", multiplier: 2.5, note: "Kebutuhan kompleks" },
];

const schedules = [
  { label: "2–4 minggu", multiplier: 1 },
  { label: "1–2 minggu", multiplier: 1.3 },
  { label: "Kurang dari 1 minggu", multiplier: 1.6 },
];

type Props = {
  prices: Record<string, string>;
  onApply: (summary: string) => void;
  disabled: boolean;
};

export function BudgetEstimator({ prices, onApply, disabled }: Props) {
  const [selected, setSelected] = useState(["digital-marketing"]);
  const [scope, setScope] = useState(scopes[1]);
  const [schedule, setSchedule] = useState(schedules[0]);
  const choices = services.map(service => {
    const price = Number(prices["price_" + service.id]);
    return Number.isFinite(price) && price > 0 ? { ...service, price } : service;
  });
  const picked = choices.filter(service => selected.includes(service.id));
  const total = picked.reduce((sum, service) => sum + service.price, 0);
  const raw = total * scope.multiplier * schedule.multiplier;
  const estimate = formatCurrency(raw < 100000 ? Math.round(raw) : Math.round(raw / 100000) * 100000);

  function toggle(id: string) {
    setSelected(ids => ids.includes(id) ? ids.filter(value => value !== id) : [...ids, id]);
  }

  function apply() {
    onApply([
      "Aku ingin mendiskusikan proyek berikut.",
      picked.map(service => service.label).join(", ") + ".",
      "Paket " + scope.label + " dengan waktu pengerjaan " + schedule.label.toLowerCase() + ".",
      "Perkiraan biaya dari website sekitar " + estimate + ".",
    ].join("\n"));
  }

  return (
    <section id="anggaran" className="estimate" aria-labelledby="estimate-heading">
      <h2 id="estimate-heading">Perkirakan biaya proyek</h2>
      <p>Pilih satu atau beberapa layanan. Angka ini perkiraan awal, biaya akhir kita sepakati setelah membahas detail proyek.</p>
      <fieldset>
        <legend>Layanan dan harga dasar</legend>
        <div className="estimate-options">
          {choices.map(({ id, label, price, unit, icon: Icon }) => (
            <button key={id} type="button" aria-pressed={selected.includes(id)} onClick={() => toggle(id)}>
              <Icon size={18} />
              <span>{label}</span>
              <small>{formatCurrency(price)} per {unit}</small>
              {selected.includes(id) && <Check size={18} className="absolute top-4 right-4" />}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>Lingkup proyek</legend>
        <div className="estimate-options">
          {scopes.map(item => (
            <button key={item.label} type="button" aria-pressed={scope === item} onClick={() => setScope(item)}>
              <span>{item.label}</span>
              <small>{item.note}</small>
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>Waktu pengerjaan</legend>
        <div className="estimate-options">
          {schedules.map(item => (
            <button key={item.label} type="button" aria-pressed={schedule === item} onClick={() => setSchedule(item)}>
              {item.label}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="estimate-total">
        <div aria-live="polite" aria-atomic="true">
          <span>{picked.length ? "Perkiraan untuk " + picked.length + " layanan" : "Pilih layanan terlebih dahulu"}</span>
          <p>{picked.length ? estimate : "—"}</p>
        </div>
        <Button type="button" className="rounded-full" size="lg" disabled={disabled || !picked.length} onClick={apply}>
          Tambahkan ke pesan <ArrowUp size={18} />
        </Button>
      </div>
    </section>
  );
}
