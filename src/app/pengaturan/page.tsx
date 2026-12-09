"use client";

/**
 * Halaman Pengaturan: status akun/cloud, ekspor laporan Excel (.xlsx),
 * aksi sinkronisasi manual, reset data lokal & muat ulang data.
 */
import { useState } from "react";
import Link from "next/link";
import { CloudUpload, CloudDownload, Trash2, Database, WifiOff } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { openMobileMenu } from "@/lib/menu";
import { Card, Button } from "@/components/ui/primitives";
import { ExportExcelCard } from "@/components/export/ExportExcelCard";
import { useFinanceStore } from "@/store/useFinanceStore";
import { localStorageHelpers } from "@/lib/storage";
import { isSupabaseConfigured } from "@/lib/supabase";
import { formatIDR } from "@/lib/utils";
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

  /** Ganti isi localStorage dengan data baru lalu segarkan store. */
  const replaceLocalData = (data: typeof transactions) => {
    localStorageHelpers.save(data);
    // Data non-kosong membatalkan penanda "sengaja kosong".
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
      <Header title="Pengaturan" subtitle="Akun, ekspor laporan & sinkronisasi data" onMenuClick={openMobileMenu} />

      {!hydrated ? (
        <div className="grid min-h-[50vh] place-items-center text-sm text-muted-ink">
          Memuat data lokal…
        </div>
      ) : (
        <div className="max-w-2xl space-y-4 pb-20 lg:pb-4">
          {message && (
            <div className="rounded-xl bg-primary/10 px-4 py-3 text-sm font-semibold text-primary">
              {message}
            </div>
          )}

          {/* Fitur Ekspor Laporan Excel (.xlsx) */}
          <ExportExcelCard
            transactions={transactions}
            userEmail={email}
            onSuccess={(msg) => flash(msg)}
          />

          {/* Status penyimpanan lokal */}
          <Card>
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-lilac/25 text-[#C8ACC0]">
                <Database size={18} className="text-[#8f6f87]" />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="text-sm font-semibold text-ink">Penyimpanan Lokal</h2>
                <p className="mt-0.5 text-xs text-muted-ink">
                  <span className="font-data">{transactions.length}</span> transaksi tersimpan di
                  browser · total{" "}
                  <span className="font-data font-semibold text-ink">
                    {<PrivacyNumber value={transactions.reduce((a, t) => a + t.amount, 0)} />}
                  </span>{" "}
                  dicatat.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button variant="danger" onClick={handleReset} className="px-3 text-xs">
                    <Trash2 size={14} /> Hapus Semua Data Lokal
                  </Button>
                </div>
              </div>
            </div>
          </Card>

          {/* Akun & sinkronisasi cloud */}
          <Card>
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary/10">
                {userId ? (
                  <CloudUpload size={18} className="text-primary" />
                ) : (
                  <WifiOff size={18} className="text-muted-ink" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="text-sm font-semibold text-ink">
                  {userId ? `Login sebagai ${email}` : "Belum login"}
                </h2>
                <p className="mt-0.5 text-xs text-muted-ink">
                  {!userId &&
                    (isSupabaseConfigured()
                      ? "Login untuk menyimpan data Anda dengan aman di cloud."
                      : "Supabase belum dikonfigurasi — isi NEXT_PUBLIC_SUPABASE_URL & ANON KEY di .env.local.")}
                </p>
                {userId && pushPending && (
                  <div className="mt-2 rounded-xl bg-expense/10 px-3 py-2 text-xs font-semibold text-expense">
                    Ada perubahan yang belum terkirim. Coba sync ulang.
                  </div>
                )}

                <div className="mt-3 flex flex-wrap gap-2">
                  {userId ? (
                    <>
                      <Button onClick={() => pushToCloud().then(() => flash("Data lokal dikirim ke cloud."))} disabled={syncing} className="px-3 text-xs">
                        <CloudUpload size={14} /> Upload Lokal → Cloud
                      </Button>
                      <Button variant="outline" onClick={() => pullFromCloud().then(() => flash("Data cloud ditarik ke perangkat."))} disabled={syncing} className="px-3 text-xs">
                        <CloudDownload size={14} /> Tarik Cloud → Lokal
                      </Button>
                      <Button variant="ghost" onClick={() => logout()} className="px-3 text-xs">
                        Keluar
                      </Button>
                    </>
                  ) : (
                    <Link href="/login">
                      <Button disabled={!isSupabaseConfigured() || !userLoaded} className="px-3 text-xs">
                        <CloudUpload size={14} /> Login / Sync ke Cloud
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </Card>

          {/* Tentang */}
          <Card className="text-xs leading-relaxed text-muted-ink">
            <b className="text-ink">Financial Mahes</b> — catat, lihat pola, dan kendalikan
            uangmu. Cepat, rapi, dan tetap bekerja tanpa internet.
          </Card>
        </div>
      )}
    </>
  );
}
