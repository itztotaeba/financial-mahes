"use client";

/**
 * Halaman Pengaturan: status akun/cloud, ekspor Excel, sinkronisasi manual,
 * reset data lokal — pelat chrome dengan anchor untuk subnav
 * (#keamanan, #privasi, #bantuan, #kontak).
 */
import { useState } from "react";
import Link from "next/link";
import { CloudUpload, CloudDownload, Trash2, Database, WifiOff } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Card, Button } from "@/components/ui/primitives";
import { ExportExcelCard } from "@/components/export/ExportExcelCard";
import { useFinanceStore } from "@/store/useFinanceStore";
import { localStorageHelpers } from "@/lib/storage";
import { isSupabaseConfigured } from "@/lib/supabase";
import { PrivacyNumber } from "@/components/PrivacyNumber";

export default function PengaturanPage() {
  const hydrated = useFinanceStore((s) => s.hydrated);
  const transactions = useFinanceStore((s) => s.transactions);
  const userId = useFinanceStore((s) => s.userId);
  const userLoaded = useFinanceStore((s) => s.userLoaded);
  const email = useFinanceStore((s) => s.email);
  const syncing = useFinanceStore((s) => s.syncing);
  const pushPending = useFinanceStore((s) => s.pushPending);
  const pushToCloud = useFinanceStore((s) => s.pushToCloud);
  const pullFromCloud = useFinanceStore((s) => s.pullFromCloud);
  const logout = useFinanceStore((s) => s.logout);

  const [message, setMessage] = useState("");

  const flash = (msg: string) => {
    setMessage(msg);
    setTimeout(() => setMessage(""), 3500);
  };

  const replaceLocalData = (data: typeof transactions) => {
    localStorageHelpers.save(data);
    if (data.length === 0) localStorageHelpers.markIntentionallyEmpty();
    else localStorageHelpers.clearIntentionallyEmpty();
    useFinanceStore.setState({ transactions: data });
  };

  const handleReset = () => {
    if (!confirm("Hapus SEMUA transaksi dari perangkat ini? Tindakan ini tidak bisa dibatalkan.")) return;
    replaceLocalData([]);
    flash("Semua data lokal telah dihapus.");
  };

  return (
    <>
      <Header title="Pengaturan" subtitle="Akun, ekspor laporan & sinkronisasi data" />

      {!hydrated ? (
        <div className="grid min-h-[50vh] place-items-center text-xs font-bold uppercase tracking-chrome text-indigo">
          Memuat data lokal…
        </div>
      ) : (
        <div className="max-w-2xl space-y-4">
          {message && (
            <div className="rounded-[2px] border border-[#b57f1d] bg-amber px-3 py-2 text-[11px] font-bold uppercase tracking-chrome text-carbon shadow-chip">
              {message}
            </div>
          )}

          <ExportExcelCard
            transactions={transactions}
            userEmail={email}
            onSuccess={(msg) => flash(msg)}
          />

          {/* Penyimpanan lokal (#privasi). */}
          <Card id="privasi" className="!p-0 overflow-hidden scroll-mt-4">
            <div className="chrome-label-bar">
              <span>≡ Penyimpanan Lokal</span>
              <Database size={13} className="text-indigo" />
            </div>
            <div className="p-4">
              <p className="text-xs text-muted-ink">
                <b className="tabular-nums text-ink">{transactions.length}</b> transaksi tersimpan di
                browser · total{" "}
                <b className="text-ink">
                  <PrivacyNumber value={transactions.reduce((a, t) => a + t.amount, 0)} />
                </b>{" "}
                dicatat.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button variant="danger" onClick={handleReset}>
                  <Trash2 size={13} /> Hapus Semua Data Lokal
                </Button>
              </div>
            </div>
          </Card>

          {/* Akun & sinkronisasi cloud (#keamanan). */}
          <Card id="keamanan" className="!p-0 overflow-hidden scroll-mt-4">
            <div className="chrome-label-bar">
              <span>≡ Akun & Sinkronisasi Cloud</span>
              {userId ? (
                <CloudUpload size={13} className="text-indigo" />
              ) : (
                <WifiOff size={13} className="text-indigo" />
              )}
            </div>
            <div className="p-4">
              <h2 className="text-xs font-black uppercase tracking-chrome text-ink">
                {userId ? `Login sebagai ${email}` : "Belum login"}
              </h2>
              <p className="mt-1 text-xs text-muted-ink">
                {!userId &&
                  (isSupabaseConfigured()
                    ? "Login untuk menyimpan data Anda dengan aman di cloud."
                    : "Supabase belum dikonfigurasi — isi NEXT_PUBLIC_SUPABASE_URL & ANON KEY di .env.local.")}
              </p>
              {userId && pushPending && (
                <div className="mt-2 rounded-[2px] border border-brandred bg-brandred/10 px-3 py-2 text-[11px] font-bold text-expense">
                  Ada perubahan yang belum terkirim. Coba sync ulang.
                </div>
              )}

              <div className="mt-3 flex flex-wrap gap-2">
                {userId ? (
                  <>
                    <Button
                      onClick={() => pushToCloud().then(() => flash("Data lokal dikirim ke cloud."))}
                      disabled={syncing}
                    >
                      <CloudUpload size={13} /> Upload Lokal → Cloud
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => pullFromCloud().then(() => flash("Data cloud ditarik ke perangkat."))}
                      disabled={syncing}
                    >
                      <CloudDownload size={13} /> Tarik Cloud → Lokal
                    </Button>
                    <Button variant="ghost" onClick={() => logout()}>
                      Keluar
                    </Button>
                  </>
                ) : (
                  <Link href="/login">
                    <Button variant="submit" disabled={!isSupabaseConfigured() || !userLoaded}>
                      <CloudUpload size={13} /> Login / Sync ke Cloud
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          </Card>

          {/* Tentang (#bantuan) + kontak (#kontak). */}
          <Card id="bantuan" className="!p-0 overflow-hidden scroll-mt-4">
            <div className="chrome-label-bar">
              <span>≡ Tentang FinTrack</span>
            </div>
            <div className="space-y-2 p-4 text-xs leading-relaxed text-muted-ink">
              <p>
                <b className="text-ink">FinTrack</b> — catat, lihat pola, dan kendalikan uangmu.
                Cepat, rapi, dan tetap bekerja tanpa internet.
              </p>
              <p id="kontak" className="scroll-mt-4">
                <b className="text-ink">Kontak & dukungan:</b>{" "}
                {email ? (
                  <a href={`mailto:${email}`} className="font-bold text-indigo hover:text-carbon">
                    {email}
                  </a>
                ) : (
                  "login untuk menghubungkan akun dukungan Anda."
                )}
              </p>
            </div>
          </Card>
        </div>
      )}
    </>
  );
}
