"use client";

/**
 * Halaman Login / Sync ke Cloud — kartu chrome di atas canvas periwinkle.
 * Alur pasca-login (cloud-first) tidak berubah:
 *  1. Login → store SELALU menarik data akun dari Supabase.
 *  2. Panel pilihan sync HANYU muncul bila ada catatan lokal nyata yang
 *     belum ada di cloud.
 */
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CloudUpload, CloudDownload, ArrowLeft } from "lucide-react";
import { Button, Input, Label, Card } from "@/components/ui/primitives";
import { useFinanceStore } from "@/store/useFinanceStore";
import { isSupabaseConfigured } from "@/lib/supabase";
import { cn } from "@/lib/utils";

export default function LoginPage() {
  const router = useRouter();
  const login = useFinanceStore((s) => s.login);
  const signup = useFinanceStore((s) => s.signup);
  const pushToCloud = useFinanceStore((s) => s.pushToCloud);
  const pullFromCloud = useFinanceStore((s) => s.pullFromCloud);
  const syncing = useFinanceStore((s) => s.syncing);
  const localCount = useFinanceStore((s) => s.transactions.length);

  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showSyncChoice, setShowSyncChoice] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!isSupabaseConfigured()) {
      setError("Supabase belum dikonfigurasi. Isi .env.local terlebih dahulu.");
      return;
    }
    if (submitting) return;
    setSubmitting(true);
    try {
      const result =
        mode === "login" ? await login(email, password) : await signup(email, password);
      if (result.error) {
        if (result.error === "CHECK_EMAIL") {
          setError(
            "Akun dibuat, tetapi Anda harus mengonfirmasi email terlebih dahulu (cek inbox). Setelah itu baru bisa login. Tip: matikan 'Confirm email' di Supabase → Authentication → Providers → Email agar bisa langsung coba."
          );
        } else {
          setError(result.error);
        }
        return;
      }
      if (result.hasLocalData) setShowSyncChoice(true);
      else router.push("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal terhubung ke Supabase.");
    } finally {
      setSubmitting(false);
    }
  };

  const finishSync = async (direction: "push" | "pull") => {
    setError("");
    try {
      if (direction === "push") await pushToCloud();
      else await pullFromCloud();
      router.push("/");
    } catch (err) {
      setError(
        err instanceof Error
          ? `Sinkronisasi gagal: ${err.message}`
          : "Sinkronisasi gagal. Pastikan script SQL 003_fix_schema.sql sudah dijalankan di Supabase."
      );
    }
  };

  /* ---------- Panel pilihan sinkronisasi ---------- */
  if (showSyncChoice) {
    return (
      <div className="grid min-h-screen place-items-center px-4 py-10">
        <Card className="w-full max-w-md !p-0 overflow-hidden text-center">
          <div className="chrome-label-bar">
            <span>≡ Sinkronisasi Cloud</span>
          </div>
          <div className="p-6">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-[4px] border border-indigo bg-palesky text-indigo shadow-chip">
              <CloudUpload size={22} />
            </span>
            <h1 className="mt-4 text-base font-black uppercase text-ink">Punya catatan offline?</h1>
            <p className="mt-1 text-xs text-muted-ink">
              Ada <b className="text-ink">{localCount}</b> transaksi yang dicatat sebelum login dan
              belum tersimpan di cloud. Kirim sekarang agar aman tersinkron?
            </p>

            {error && (
              <p className="mt-3 rounded-[2px] border border-brandred bg-brandred/10 px-3 py-2 text-left text-[11px] font-bold text-expense">
                {error}
              </p>
            )}

            <div className="mt-6 space-y-3">
              <Button variant="submit" onClick={() => finishSync("push")} disabled={syncing} className="w-full">
                <CloudUpload size={14} /> Upload ke Supabase (rekomendasi)
              </Button>
              <Button variant="outline" onClick={() => finishSync("pull")} disabled={syncing} className="w-full">
                <CloudDownload size={14} /> Tarik data dari Supabase (timpa lokal)
              </Button>
              <button
                onClick={() => router.push("/")}
                className="text-[11px] font-bold uppercase tracking-chrome text-muted-ink hover:text-ink"
              >
                Lewati — sinkron nanti saja lewat Pengaturan
              </button>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  /* ---------- Form login/signup ---------- */
  return (
    <div className="grid min-h-screen place-items-center px-4 py-10">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="mb-4 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-chrome text-indigo hover:text-carbon"
        >
          <ArrowLeft size={14} /> Kembali ke aplikasi
        </Link>

        <Card className="!p-0 overflow-hidden">
          {/* Kepala carbon dengan logo pill. */}
          <div className="carbon-slab halftone !rounded-none flex items-center gap-3 border-x-0 border-t-0 px-4 py-3">
            <span className="grid place-items-center rounded-full border border-black bg-white px-3 py-0.5">
              <span className="font-heading text-[15px] font-black leading-tight text-brandred">
                FinTrack
              </span>
            </span>
            <div>
              <h1 className="text-xs font-black uppercase tracking-chrome text-white">
                Login / Sync ke Cloud
              </h1>
              <p className="text-[10px] text-palesky/80">
                Opsional — aplikasi tetap penuh fungsi tanpa akun.
              </p>
            </div>
          </div>

          <div className="p-6">
            {/* Toggle mode. */}
            <div className="chrome-inset mb-5 grid grid-cols-2 gap-1 !rounded-[2px] !p-1">
              {(["login", "signup"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={cn(
                    "rounded-[2px] py-2 text-[11px] font-bold uppercase tracking-chrome transition-all",
                    mode === m
                      ? "border border-[#b57f1d] bg-amber text-carbon shadow-chip"
                      : "text-indigo hover:bg-white/60"
                  )}
                >
                  {m === "login" ? "Masuk" : "Daftar"}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>Email</Label>
                <Input
                  type="email"
                  required
                  placeholder="mahes@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div>
                <Label>Kata Sandi</Label>
                <Input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Minimal 6 karakter"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              {error && <p className="text-[11px] font-bold text-expense">{error}</p>}

              <Button variant="submit" type="submit" disabled={submitting} className="w-full">
                {submitting ? (
                  <>
                    <span
                      className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white"
                      aria-hidden
                    />
                    Memproses…
                  </>
                ) : mode === "login" ? (
                  "Masuk & Aktifkan Sinkronisasi"
                ) : (
                  "Buat Akun & Sinkronkan"
                )}
              </Button>

              {!isSupabaseConfigured() && (
                <p className="rounded-[2px] border border-[#b57f1d] bg-amber/20 px-3 py-2 text-[11px] text-carbon">
                  Belum ada konfigurasi Supabase. Salin <code>.env.example</code> menjadi{" "}
                  <code>.env.local</code> lalu isi URL & anon key project Anda.
                </p>
              )}
            </form>
          </div>
        </Card>
      </div>
    </div>
  );
}
