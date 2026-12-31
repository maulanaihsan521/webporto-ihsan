"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { contactLimits, contactSchema, type ContactFormValues } from "@/lib/contact-fields";
import { BudgetEstimator } from "./budget-estimator";
import { Loader2, Send, CheckCircle2, AlertCircle, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function ContactForm({ children, prices }: { children: React.ReactNode; prices?: Record<string, string> }) {
  const [lastEstimate, setLastEstimate] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    getValues,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      subject: "",
      message: "",
    },
  });

  // Preserve the context of links from the service cards or CV request.
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const layanan = params.get("layanan");
      if (params.get("topik") === "cv") {
        setValue("subject", "Permintaan CV", { shouldDirty: true });
        return;
      }
      if (layanan?.trim()) {
        const subject = `Permintaan penawaran: ${layanan.trim()}`.slice(0, contactLimits.subject);
        setValue("subject", subject, { shouldDirty: true });
      }
    } catch {
      // URLSearchParams tidak didukung — abaikan prefill
    }
  }, [setValue]);

  function addEstimate(summary: string) {
    const message = getValues("message").trimEnd();
    const brief = lastEstimate && message.endsWith(lastEstimate)
      ? message.slice(0, -lastEstimate.length).trimEnd()
      : message;
    const next = [brief, summary].filter(Boolean).join("\n\n");
    if (next.length > contactLimits.message) {
      toast.error("Pesan akan melebihi 5.000 karakter. Persingkat dulu agar estimasi bisa ditambahkan.");
      return;
    }
    setSubmitted(false);
    if (!getValues("subject")?.trim()) setValue("subject", "Konsultasi anggaran proyek");
    setValue("message", next, { shouldDirty: true, shouldValidate: true });
    setLastEstimate(summary);
    requestAnimationFrame(() => {
      const field = document.getElementById("c-message");
      field?.focus({ preventScroll: true });
      field?.scrollIntoView({ block: "center" });
    });
  }

  const onSubmit = async (values: ContactFormValues) => {
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          phone: values.phone?.trim() || null,
          subject: values.subject?.trim() || null,
          message: values.message.trim(),
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        if (res.status === 429) setError("Pesan sudah mencapai batas pengiriman. Coba lagi nanti atau gunakan email.");
        else if (res.status === 403) setError("Pesan tidak dapat diproses. Coba ubah teks atau hubungi aku lewat email.");
        else setError(data.error ?? "Gagal mengirim pesan. Silakan coba lagi beberapa saat.");
        return;
      }

      toast.success("Pesan terkirim!");
      setSubmitted(true);
      setLastEstimate("");
      reset();
    } catch {
      setError("Koneksi terputus. Coba kirim lagi atau hubungi aku lewat email.");
    }
  };

  const confirmation = (
    <Card className="glass-strong relative overflow-hidden p-4 text-center sm:p-10">
      <div className="mesh-bg opacity-40" aria-hidden />
      <div className="relative z-10 flex flex-col items-center">
        <div className="mb-5 flex size-16 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-800 dark:text-emerald-400 ring-4 ring-emerald-500/10">
          <CheckCircle2 className="size-9" />
        </div>
        <h2 role="status" className="text-2xl font-bold">Pesan terkirim!</h2>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          Terima kasih sudah menghubungiku. Aku akan membalas lewat email yang kamu cantumkan.
        </p>
        <Button
          type="button"
          variant="outline"
          className="mt-6 gap-1.5 rounded-full"
          onClick={() => setSubmitted(false)}
        >
          <RotateCcw className="size-3.5" />
          Kirim pesan lain
        </Button>
      </div>
    </Card>
  );

  const form = (
    <Card id="pesan" className="glass-strong relative overflow-hidden p-6 sm:p-8">
      <div className="relative z-10">
        <div className="mb-6">
          <h2 className="text-xl font-bold sm:text-2xl">Kirim pesan</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Kolom bertanda bintang wajib diisi.
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-5"
          noValidate
          aria-label="Formulir kontak"
        >
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {/* Name */}
            <div className="space-y-1.5">
              <Label htmlFor="c-name" className="text-xs font-medium">
                Nama <span className="text-destructive">*</span>
              </Label>
              <Input
                id="c-name"
                type="text"
                placeholder="Nama lengkap"
                autoComplete="name"
                disabled={isSubmitting}
                maxLength={contactLimits.name}
                required
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? "c-name-error" : undefined}
                className={cn(
                  "h-11",
                  errors.name && "border-rose-500 focus-visible:ring-rose-500/30",
                )}
                {...register("name")}
              />
              {errors.name && (
                <p id="c-name-error" role="alert" className="flex items-center gap-1 text-xs text-destructive">
                  <AlertCircle className="size-3" />
                  {errors.name.message}
                </p>
              )}
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <Label htmlFor="c-email" className="text-xs font-medium">
                Email <span className="text-destructive">*</span>
              </Label>
              <Input
                id="c-email"
                type="email"
                placeholder="email@contoh.com"
                autoComplete="email"
                disabled={isSubmitting}
                maxLength={contactLimits.email}
                required
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "c-email-error" : undefined}
                className={cn(
                  "h-11",
                  errors.email && "border-rose-500 focus-visible:ring-rose-500/30",
                )}
                {...register("email")}
              />
              {errors.email && (
                <p id="c-email-error" role="alert" className="flex items-center gap-1 text-xs text-destructive">
                  <AlertCircle className="size-3" />
                  {errors.email.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {/* Phone */}
            <div className="space-y-1.5">
              <Label htmlFor="c-phone" className="text-xs font-medium">
                Telepon <span className="text-muted-foreground">(opsional)</span>
              </Label>
              <Input
                id="c-phone"
                type="tel"
                placeholder="+62 812 3456 7890"
                autoComplete="tel"
                disabled={isSubmitting}
                maxLength={contactLimits.phone}
                aria-invalid={!!errors.phone}
                aria-describedby={errors.phone ? "c-phone-error" : undefined}
                className={cn(
                  "h-11",
                  errors.phone && "border-rose-500 focus-visible:ring-rose-500/30",
                )}
                {...register("phone")}
              />
              {errors.phone && (
                <p id="c-phone-error" role="alert" className="flex items-center gap-1 text-xs text-destructive">
                  <AlertCircle className="size-3" />
                  {errors.phone.message}
                </p>
              )}
            </div>

            {/* Subject */}
            <div className="space-y-1.5">
              <Label htmlFor="c-subject" className="text-xs font-medium">
                Subjek <span className="text-muted-foreground">(opsional)</span>
              </Label>
              <Input
                id="c-subject"
                type="text"
                placeholder="Tentang apa?"
                disabled={isSubmitting}
                maxLength={contactLimits.subject}
                aria-invalid={!!errors.subject}
                aria-describedby={errors.subject ? "c-subject-error" : undefined}
                className={cn(
                  "h-11",
                  errors.subject && "border-rose-500 focus-visible:ring-rose-500/30",
                )}
                {...register("subject")}
              />
              {errors.subject && (
                <p id="c-subject-error" role="alert" className="flex items-center gap-1 text-xs text-destructive">
                  <AlertCircle className="size-3" />
                  {errors.subject.message}
                </p>
              )}
            </div>
          </div>

          {/* Message */}
          <div className="space-y-1.5">
            <Label htmlFor="c-message" className="text-xs font-medium">
              Pesan <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="c-message"
              placeholder="Apa yang ingin kamu buat?"
              disabled={isSubmitting}
              maxLength={contactLimits.message}
              rows={6}
              required
              aria-invalid={!!errors.message}
              aria-describedby="c-message-help"
              className={cn(
                "min-h-[140px] resize-y",
                errors.message && "border-rose-500 focus-visible:ring-rose-500/30",
              )}
              {...register("message")}
            />
            <div id="c-message-help" className="flex flex-wrap items-center justify-between gap-1 text-xs">
              {errors.message ? (
                <p role="alert" className="flex items-center gap-1 text-destructive">
                  <AlertCircle className="size-3" />
                  {errors.message.message}
                </p>
              ) : (
                <span className="text-muted-foreground">
                  Aku membalas lewat email.
                </span>
              )}
              <span className="text-muted-foreground">
                10–5.000 karakter
              </span>
            </div>
          </div>

          {error && <p className="text-destructive text-sm" role="alert">{error}</p>}
          <div className="flex flex-col items-start sm:flex-row sm:items-center gap-3 pt-1">
            <Button
              type="submit"
              disabled={isSubmitting}
              className="gap-1.5 rounded-full"
              size="lg"
            >
              {isSubmitting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Send className="size-4" />
              )}
              {isSubmitting ? "Mengirim..." : "Kirim pesan"}
            </Button>
            <p className="text-xs text-muted-foreground">
              Dengan mengirim, kamu menyetujui{" "}
              <Link
                href="/privacy-policy" prefetch={false}
                className="font-medium text-primary hover:underline"
              >
                kebijakan privasi
              </Link>.
            </p>
          </div>
        </form>
      </div>
    </Card>
  );

  return (
    <>
      <div className="contact-grid">
        {children}
        <div id="contact-form" className="scroll-mt-24">
          {submitted ? confirmation : form}
        </div>
      </div>
      {prices && <BudgetEstimator prices={prices} onApply={addEstimate} disabled={isSubmitting} />}
    </>
  );
}
