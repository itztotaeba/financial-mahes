"use client";

/**
 * Halaman Dashboard — "console chrome" sesuai referensi
 * fintrack-dashboard-console-chrome.png:
 * [Greeting + bulan + tambah] → [Saldo | Tile 2×2 | Arus Kas 6 bulan]
 * → [Batas Pengeluaran | Aktivitas Terbaru] → plate fitur lama
 * (Red Flag, cashflow harian, wawasan kategori, alert anggaran, tabungan).
 */
import { useState } from "react";
import { Plus } from "lucide-react";
import { Button, Card } from "@/components/ui/primitives";
import { RedFlagAlert } from "@/components/dashboard/RedFlagAlert";
import { BudgetAlerts } from "@/components/budget/BudgetAlerts";
import { BudgetSavingsWidget } from "@/components/dashboard/BudgetSavingsWidget";
import { CashflowChart } from "@/components/charts/CashflowChart";
import { CategoryPie } from "@/components/charts/CategoryPie";
import {
  SaldoPlate,
  StatTiles,
  CashflowSixMonths,
  BudgetLimitPlate,
  ActivityPlate,
} from "@/components/dashboard/ConsolePlates";
import {
  useDashboardData,
  useMonthlyCashflow,
  usePeriodComparison,
} from "@/lib/selectors";
import { useFinanceStore } from "@/store/useFinanceStore";
import { dateOnly, todayISO } from "@/lib/utils";

/** 12 bulan terakhir sebagai opsi dropdown periode. */
function monthOptions(): { key: string; label: string }[] {
  const now = new Date();
  const out: { key: string; label: string }[] = [];
  for (let i = 0; i < 12; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    out.push({
      key,
      label: d.toLocaleDateString("id-ID", { month: "long", year: "numeric" }),
    });
  }
  return out;
}

export default function DashboardPage() {
  const hydrated = useFinanceStore((s) => s.hydrated);
  const isEmpty = useFinanceStore((s) => s.transactions.length === 0);
  const email = useFinanceStore((s) => s.email);
  const userId = useFinanceStore((s) => s.userId);
  const transactions = useFinanceStore((s) => s.transactions);

  const [month, setMonth] = useState(() => dateOnly(todayISO()).slice(0, 7));
  const { summary, cashflow, categories, monthCount } = useDashboardData(month);
  const monthly = useMonthlyCashflow(6, month);
  const comparison = usePeriodComparison(month);

  const name = (email?.split("@")[0] ?? "Mahes").toUpperCase();
  const hour = new Date().getHours();
  const greeting =
    hour < 11 ? "Selamat Pagi" : hour < 15 ? "Selamat Siang" : hour < 19 ? "Selamat Sore" : "Selamat Malam";

  const net = comparison.current.net;
  const prevBalance = summary.balance - net;
  const growthPct = prevBalance !== 0 ? (net / Math.abs(prevBalance)) * 100 : null;
  const prevCount = transactions.filter(
    (t) => dateOnly(t.date).slice(0, 7) === comparison.prevMonth.periodKey
  ).length;

  const netPct =
    comparison.prevMonth.net !== 0
      ? ((net - comparison.prevMonth.net) / Math.abs(comparison.prevMonth.net)) * 100
      : net !== 0
        ? 100
        : 0;

  return (
    <div className="space-y-4">
      {/* Baris sambutan: judul display + bubble maskot + periode + aksi utama. */}
      <div className="flex flex-wrap items-start gap-x-4 gap-y-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-black uppercase leading-none text-ink text-glass-shadow sm:text-[32px]">
            {greeting}, {name}
          </h1>
          <p className="mt-1.5 text-xs text-muted-ink">
            {isEmpty
              ? "Waktunya menulis cerita finansialmu — mulai dari satu catatan."
              : "Pantau saldo, pemasukan, pengeluaran, dan arus kas Anda."}
          </p>
        </div>

        <div className="relative mt-1 hidden lg:block" aria-hidden>
          <div className="rounded-[6px] border border-hairline bg-white px-4 py-2 text-[11px] text-ink shadow-chip">
            Selamat datang di FinTrack!
          </div>
          <div className="absolute -bottom-[5px] left-6 h-2.5 w-2.5 rotate-45 border-b border-r border-hairline bg-white" />
        </div>

        <div className="ml-auto flex items-center gap-2">
          <select
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            aria-label="Pilih bulan"
            className="chrome-chip h-8 cursor-pointer px-2 text-[11px] font-bold uppercase tracking-chrome text-ink outline-none focus:border-indigo"
          >
            {monthOptions().map(({ key, label }) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
          <Button variant="submit" className="h-8" onClick={() => window.openTransactionModal?.()}>
            <Plus size={14} /> Tambah Transaksi
          </Button>
        </div>
      </div>

      {!hydrated ? (
        <div className="grid min-h-[50vh] place-items-center text-xs font-bold uppercase tracking-chrome text-indigo">
          Memuat data lokal…
        </div>
      ) : (
        <>
          {/* Onboarding akun kosong. */}
          {isEmpty && (
            <Card>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <h2 className="text-base font-black uppercase text-ink">
                    {userId ? `Halo, ${name}!` : "Selamat datang di FinTrack"}
                  </h2>
                  <p className="mt-1 max-w-xl text-xs leading-relaxed text-muted-ink">
                    Setiap rupiah punya cerita. Mulai catat pengeluaran & pemasukan pertamamu hari
                    ini — dalam 30 detik, grafik dan wawasan keuanganmu langsung hidup.
                  </p>
                </div>
                <Button variant="submit" onClick={() => window.openTransactionModal?.()} className="shrink-0">
                  <Plus size={14} /> Catat Transaksi Pertama
                </Button>
              </div>
            </Card>
          )}

          {/* Baris 1: saldo | tile statistik | grafik arus kas. */}
          <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-2 xl:grid-cols-[minmax(280px,340px)_minmax(280px,320px)_1fr]">
            <SaldoPlate balance={summary.balance} growthPct={growthPct} txCount={transactions.length} />
            <StatTiles
              income={summary.monthIncome}
              expense={summary.monthExpense}
              net={net}
              count={monthCount}
              incomePct={comparison.momIncomePct}
              expensePct={comparison.momExpensePct}
              netPct={netPct}
              countDelta={monthCount - prevCount}
            />
            <div className="lg:col-span-2 xl:col-span-1">
              <CashflowSixMonths data={monthly} currentKey={month} />
            </div>
          </div>

          {/* Baris 2: batas pengeluaran | aktivitas terbaru. */}
          <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(280px,340px)_1fr]">
            <BudgetLimitPlate month={month} />
            <ActivityPlate
              transactions={transactions}
              onEdit={(t) => window.openTransactionModal?.(t)}
            />
          </div>

          {/* Fitur lama dipertahankan sebagai plate chrome tambahan. */}
          <RedFlagAlert summary={summary} />

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-5">
            <div className="xl:col-span-3">
              <CashflowChart data={cashflow} />
            </div>
            <div className="xl:col-span-2">
              <CategoryPie data={categories} />
            </div>
          </div>

          <BudgetAlerts compact limit={3} />
          <BudgetSavingsWidget />
        </>
      )}
    </div>
  );
}
