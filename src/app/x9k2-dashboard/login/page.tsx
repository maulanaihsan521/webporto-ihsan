"use client";

import { useState } from "react";
import { Mail, Lock, Eye, EyeOff, ArrowRight, Loader2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);


  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Login gagal");
        return;
      }
      if (data.user?.role !== "ADMIN") {
        toast.error("Akun ini tidak memiliki akses ke studio.");
        return;
      }
      // The server layout needs to read the newly issued session cookie.
      window.location.replace("/x9k2-dashboard");
    } catch {
      toast.error("Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="studio-login min-h-dvh relative flex items-center justify-center p-4 overflow-hidden">
      <div className="absolute inset-0 animated-gradient" />
      <div className="mesh-bg" />
      <main className="relative z-10 w-full max-w-md">
        <Card className="rounded-3xl p-6 sm:p-8 shadow-xl">
          <div className="text-center mb-7">
            <div className="inline-flex size-16 rounded-2xl bg-primary items-center justify-center text-primary-foreground font-bold text-xl shadow-lg shadow-primary/30 mb-4">
              <ShieldCheck className="size-8" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">Masuk ke studio</h1>
            <p className="text-sm text-muted-foreground mt-1">Kelola karya dan tulisanmu</p>
          </div>

          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <Input
                  id="email" autoComplete="username" name="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-9 rounded-xl h-11"
                  placeholder="nama@contoh.com"
                  required
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Kata sandi</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <Input
                  id="password" autoComplete="current-password" name="password"
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-9 pr-9 rounded-xl h-11"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                  className="absolute right-0 top-1/2 grid size-11 -translate-y-1/2 place-items-center text-muted-foreground hover:text-foreground"
                >
                  {showPass ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>

            <Button aria-label="Masuk" aria-busy={loading} type="submit" disabled={loading} className="w-full h-11 rounded-xl text-base shadow-lg shadow-primary/30">
              {loading ? <Loader2 className="size-4 animate-spin" /> : <>Masuk <ArrowRight className="size-4" /></>}
            </Button>
          </form>
        </Card>
        <p className="text-center text-xs text-muted-foreground mt-4">
          © {new Date().getFullYear()} Maulana Ihsan Rohim · Portfolio CMS
        </p>
      </main>
    </div>
  );
}
