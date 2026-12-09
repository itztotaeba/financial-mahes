"use client";

/**
 * Halaman Laporan: tren bulanan (bar chart) + tabel rekap per kategori.
 */
import { useMemo } from "react";
import { TrendingUp } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import { Header } from "@/components/layout/Header";
import { openMobileMenu } from "@/lib/menu";
import { Card } from "@/components/ui/primitives";
import { EmptyState } from "@/components/ui/EmptyState";
import { PeriodComparison } from "@/components/comparison/PeriodComparison";
import { useFinanceStore } from "@/store/useFinanceStore";
import { CATEGORY_MAP } from "@/types";
import { formatIDR, formatIDRCompact , dateOnly} from "@/lib/utils";
import { PrivacyNumber } from "@/components/PrivacyNumber";
import { usePrivacy } from "@/contexts/PrivacyContext";

export default function LaporanPage() {
  const hydrated = useFinanceStore((s) => s.hydrated);
  const transactions = useFinanceStore((s) => s.transactions);
  const { isPrivacyMode } = usePrivacy();

  // ---- Rekap per bulan (maks 6 bulan terakhir yang ada datanya) ----
  const monthly = useMemo(() => {
    const map: Record<string, { income: number; expense: number }> = {};
    for (const t of transactions) {
      const key = dateOnly(t.date).slice(0, 7); // YYYY-MM (toleran format datetime)
      map[key] ??= { income: 0, expense: 0 };
      if (t.type === "income") map[key].income += t.amount;
      else map[key].expense += t.amount;
    }
    return Object.entries(map)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([key, v]) => ({
        label: new Date(`${key}-01T00:00:00`).toLocaleDateString("id-ID", {
          month: "short",
          year: "2-digit",
        }),
        Pemasukan: v.income,
        Pengeluaran: v.expense,
      }));
  }, [transactions]);

  // ---- Rekap kategori (seluruh periode) ----
  const byCategory = useMemo(() => {
    const map: Record<string, { income: number; expense: number; count: number }> = {};
    for (const t of transactions) {
      map[t.category] ??= { income: 0, expense: 0, count: 0 };
      if (t.type === "income") map[t.category].income += t.amount;
      else map[t.category].expense += t.amount;
      map[t.category].count++;
    }
    return Object.entries(map)
      .map(([key, v]) => ({ key, ...v }))
      .sort((a, b) => b.expense + b.income - (a.expense + a.income));
  }, [transactions]);


  return (
    <>
      <Header title="Laporan" subtitle="Analisa bulanan & perilaku belanja" onMenuClick={openMobileMenu} />

      {!hydrated ? (
        <div className="grid min-h-[50vh] place-items-center text-sm text-muted-ink">
          Memuat data lokal…
        </div>
      ) : (
        <div className="space-y-4 pb-20 lg:pb-4">
          {/* Laporan butuh data — tampilkan onboarding bila masih kosong */}
          {transactions.length === 0 && (
            <Card>
              <EmptyState
                icon={<TrendingUp size={26} />}
                title="Laporan menanti datamu"
                description="Setelah beberapa transaksi tercatat, analisa bulanan dan rekap kategori akan muncul di sini secara otomatis."
                actionLabel="Mulai Mencatat"
                onAction={() => window.openTransactionModal?.()}
              />
            </Card>
          )}

          {/* Fitur Perbandingan Periode (MoM & YoY) */}
          <PeriodComparison />

          {/* Tren bulanan */}
          <Card>
            <h2 className="text-base font-semibold text-ink">Tren Bulanan</h2>
            <p className="mb-4 text-xs text-muted-ink">Pemasukan vs pengeluaran per bulan</p>
            <div className="h-64 w-full sm:h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthly} margin={{ top: 4, right: 4, left: -4, bottom: 0 }}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#00000010" />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 12, fill: "#151516", opacity: 0.6, fontFamily: "var(--font-data)" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tickFormatter={(v: number) => (isPrivacyMode ? "•••" : formatIDRCompact(v))}
                    tick={{ fontSize: 11, fill: "#151516", opacity: 0.5, fontFamily: "var(--font-data)" }}
                    axisLine={false}
                    tickLine={false}
                    width={64}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 12,
                      border: "none",
                      boxShadow: "0 8px 24px rgba(0,0,0,.12)",
                      fontSize: 12,
                    }}
                    formatter={(value) => (isPrivacyMode ? "Rp •••••" : formatIDR(Number(value)))}
                  />
                  <Legend iconType="circle" iconSize={8} />
                  <Bar dataKey="Pemasukan" fill="#4FB279" radius={[6, 6, 0, 0]} maxBarSize={28} />
                  <Bar dataKey="Pengeluaran" fill="#D3534C" radius={[6, 6, 0, 0]} maxBarSize={28} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Tabel rekap kategori */}
          <Card>
            <h2 className="mb-1 text-base font-semibold text-ink">Rekap per Kategori</h2>
            <p className="mb-4 text-xs text-muted-ink">Total nominal sepanjang periode tercatat</p>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[480px] text-left text-sm">
                <thead>
                  <tr className="border-b border-black/10 text-xs uppercase tracking-wide text-muted-ink">
                    <th className="py-2.5 pr-3 font-semibold">Kategori</th>
                    <th className="py-2.5 pr-3 text-right font-semibold">Transaksi</th>
                    <th className="py-2.5 pr-3 text-right font-semibold">Pemasukan</th>
                    <th className="py-2.5 text-right font-semibold">Pengeluaran</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/5">
                  {byCategory.map((row) => {
                    const info = CATEGORY_MAP[row.key] ?? CATEGORY_MAP.lainnya;
                    return (
                      <tr key={row.key} className="hover:bg-black/[0.02]">
                        <td className="py-3 pr-3">
                          <span className="flex items-center gap-2 font-semibold text-ink">
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{ backgroundColor: info.color }}
                            />
                            {info.label}
                          </span>
                        </td>
                        <td className="font-data py-3 pr-3 text-right tabular-nums text-muted-ink">
                          {row.count}
                        </td>
                        <td className="font-data py-3 pr-3 text-right font-semibold tabular-nums text-income">
                          {row.income > 0 ? <PrivacyNumber value={row.income} /> : "—"}
                        </td>
                        <td className="font-data py-3 text-right font-semibold tabular-nums text-expense">
                          {row.expense > 0 ? <PrivacyNumber value={row.expense} /> : "—"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}
    </>
  );
}
