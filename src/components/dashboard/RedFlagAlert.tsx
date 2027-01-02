"use client";

/**
 * Indikator "Red Flag" keuangan: alert bila rasio bakar bulan ini > 80%.
 * Gaya console chrome: label bar berwarna sesuai status (merah / amber).
 */
import { Card } from "@/components/ui/primitives";
import { usePrivacy } from "@/contexts/PrivacyContext";
import { PrivacyNumber } from "@/components/PrivacyNumber";
import type { Summary } from "@/lib/selectors";

export function RedFlagAlert({ summary }: { summary: Summary }) {
  const ratio = Math.min(summary.burnRatio, 1);
  const { isPrivacyMode } = usePrivacy();
  const burnPct = isPrivacyMode ? "•••" : `${(summary.burnRatio * 100).toFixed(0)}%`;

  if (summary.redFlagStatus === "no-data") {
    return (
      <Card className="!p-0 overflow-hidden">
        <div className="chrome-label-bar">
          <span>≡ Rasio Bakar Bulan Ini</span>
          <span className="text-indigo">Belum ada data</span>
        </div>
        <p className="p-4 text-xs leading-relaxed text-muted-ink">
          Rasio bakar membandingkan pengeluaran vs pemasukan <b>bulan berjalan</b>. Indikator akan
          muncul setelah ada transaksi di bulan ini.
        </p>
      </Card>
    );
  }

  if (summary.redFlagStatus === "red") {
    return (
      <Card className="!p-0 overflow-hidden !border-brandred">
        <div className="flex flex-wrap items-center justify-between gap-2 bg-brandred px-3 py-1.5 text-[11px] font-bold uppercase tracking-chrome text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]">
          <span>⚠ Red Flag! Pengeluaran terlalu tinggi</span>
          <span className="rounded-[2px] bg-white px-1.5 py-0.5 tabular-nums text-brandred">
            {burnPct} dari pemasukan
          </span>
        </div>
        <p className="p-4 text-xs leading-relaxed text-ink">
          Bulan ini Anda menghabiskan{" "}
          <b className="text-expense">
            <PrivacyNumber value={summary.monthExpense} />
          </b>{" "}
          dari pemasukan{" "}
          <b className="text-indigo">
            <PrivacyNumber value={summary.monthIncome} />
          </b>
          . Idealnya pengeluaran di bawah 80% agar dana tetap bertumbuh.
        </p>
      </Card>
    );
  }

  return (
    <Card className="!p-0 overflow-hidden">
      <div className="chrome-label-bar">
        <span>≡ Kondisi Keuangan Sehat</span>
        <span className="tabular-nums text-indigo">Rasio bakar: {burnPct}</span>
      </div>
      <div className="p-4">
        <div className="chrome-inset h-2.5 overflow-hidden !rounded-[2px] !p-0">
          <div
            className="h-full bg-amber shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] transition-all"
            style={{ width: `${Math.max(ratio * 100, 4)}%` }}
          />
        </div>
      </div>
    </Card>
  );
}
