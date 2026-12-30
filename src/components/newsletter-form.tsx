"use client";

import { useState } from "react";
import { Mail, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  // UX/A11Y FIX (2026-12-03): error kini tampil INLINE dengan role="alert"
  // (sebelumnya hanya toast — user screen reader & yang tidak melihat toast
  // tidak tahu kenapa gagal). aria-invalid menandai input bermasalah.
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        setDone(true);
        toast.success("Berhasil berlangganan!");
        setEmail("");
      } else {
        const msg = data.error || "Gagal berlangganan";
        setError(msg);
        toast.error(msg);
      }
    } catch {
      const msg = "Terjadi kesalahan. Coba lagi nanti.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 text-sm font-medium" role="status">
        <CheckCircle2 className="size-4" />
        Terima kasih sudah berlangganan!
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-2 max-w-md w-full mx-auto">
      <div className="flex flex-col sm:flex-row gap-3">
        <Input
          type="email"
          autoComplete="email"
          aria-label="Email untuk berlangganan"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (error) setError(null);
          }}
          placeholder="nama@email.com"
          required
          aria-invalid={!!error}
          aria-describedby={error ? "newsletter-error" : undefined}
          className="rounded-xl h-12 flex-1"
        />
        <Button type="submit" disabled={loading} className="rounded-xl h-12 px-6 ">
          {loading ? <Loader2 className="size-4 animate-spin" /> : <><Mail className="size-4" /> Langganan</>}
        </Button>
      </div>
      {error && (
        <p id="newsletter-error" role="alert" className="flex items-center gap-1 text-sm text-destructive">
          <AlertCircle className="size-3" />
          {error}
        </p>
      )}
    </form>
  );
}
