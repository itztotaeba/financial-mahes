"use client";

/**
 * Halaman /add — fallback deep-link FAB bottom-tab: buka modal transaksi
 * global lalu kembali ke Dashboard.
 */
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { useFinanceStore } from "@/store/useFinanceStore";

export default function AddPage() {
  const router = useRouter();
  const hydrated = useFinanceStore((s) => s.hydrated);

  useEffect(() => {
    if (!hydrated) return;
    window.openTransactionModal?.();
    const id = window.setTimeout(() => router.replace("/"), 150);
    return () => window.clearTimeout(id);
  }, [hydrated, router]);

  return (
    <div>
      <Header title="Tambah Transaksi" subtitle="Membuka form transaksi…" />
      <p className="text-xs text-muted-ink">Mengalihkan kembali ke Dashboard…</p>
    </div>
  );
}
