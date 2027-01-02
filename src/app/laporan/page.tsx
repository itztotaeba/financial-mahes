"use client";

/**
 * Halaman Laporan: tren bulanan (bar chart chrome-indigo/carbon)
 * + tabel rekap per kategori bergaya console chrome.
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
import { Card } from "@/components/ui/primitives";
import { EmptyState } from "@/components/ui/EmptyState";
import { PeriodComparison } from "@/components/comparison/PeriodComparison";
import { useFinanceStore } from "@/store/useFinanceStore";
import { CATEGORY_MAP } from "@/types";
import { cn, formatIDR, formatIDRCompact, dateOnly } from "@/lib/utils";
import { PrivacyNumber } from "@/components/PrivacyNumber";
import { usePrivacy } from "@/contexts/PrivacyContext";

const tooltipStyle: React.CSSProperties = {
  borderRadius: 2,
  border: "1px solid #3d4f97",
  background: "#ffffff",
  boxShadow: "0 2px 0 rgba(61,79,151,0.55)",
  fontSize: 11,
  fontFamily: "Arial, Helvetica, sans-serif",
};

export default function LaporanPage() {
  const hydrated = useFinanceStore((s) => s.hydrated);
  const transactions = useFinanceStore((s) => s.transactions);
  const { isPrivacyMode } = usePrivacy();

  const monthly = useMemo(() => {
    const map: Record<string, { income: number; expense: number }> = {};
    for (const t of transactions) {
      const key = dateOnly(t.date).slice(0, 7);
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
      <Header title="Laporan" subtitle="Analisa bulanan & perilaku belanja" />

      {!hydrated ? (
        <div className="grid min-h-[50vh] place-items-center text-xs font-bold uppercase tracking-chrome text-indigo">
          Memuat data lokal…
        </div>
      ) : (
        <div className="space-y-4">
          {transactions.length === 0 && (
            <Card>
              <EmptyState
                icon={<TrendingUp size={24} />}
                title="Laporan menanti datamu"
                description="Setelah beberapa transaksi tercatat, analisa bulanan dan rekap kategori akan muncul di sini secara otomatis."
                actionLabel="Mulai Mencatat"
                onAction={() => window.openTransactionModal?.()}
              />
            </Card>
          )}

          <PeriodComparison />

          {/* Tren bulanan. */}
          <Card className="!p-0 overflow-hidden">
            <div className="chrome-label-bar">
              <span>≡ Tren Bulanan</span>
              <span className="text-indigo">Pemasukan vs pengeluaran</span>
            </div>
            <div className="h-64 w-full p-3 sm:h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthly} margin={{ top: 4, right: 4, left: -4, bottom: 0 }}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#5a5f8c55" />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11, fill: "#3d4f97", fontFamily: "Arial, Helvetica, sans-serif" }}
                    axisLine={{ stroke: "#3d4f97" }}
                    tickLine={false}
                  />
                  <YAxis
                    tickFormatter={(v: number) => (isPrivacyMode ? "•••" : formatIDRCompact(v))}
                    tick={{ fontSize: 10, fill: "#3d4f97", fontFamily: "Arial, Helvetica, sans-serif" }}
                    axisLine={false}
                    tickLine={false}
                    width={64}
                  />
                  <Tooltip
                    cursor={{ fill: "#9fbee733" }}
                    contentStyle={tooltipStyle}
                    formatter={(value) => (isPrivacyMode ? "Rp •••••" : formatIDR(Number(value)))}
                  />
                  <Legend
                    formatter={(value) => (
                      <span style={{ fontSize: 11, fontWeight: 700, color: "#21242e", textTransform: "uppercase", letterSpacing: 0.5 }}>
                        {value}
                      </span>
                    )}
                    iconType="circle"
                    iconSize={8}
                  />
                  <Bar dataKey="Pemasukan" fill="#3d4f97" maxBarSize={28} />
                  <Bar dataKey="Pengeluaran" fill="#21242e" maxBarSize={28} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Tabel rekap kategori. */}
          <Card className="!p-0 overflow-hidden">
            <div className="chrome-label-bar">
              <span>≡ Rekap per Kategori</span>
              <span className="text-indigo">Seluruh periode</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[480px] text-left text-xs">
                <thead>
                  <tr className="bg-palesky text-[10px] uppercase tracking-chrome text-indigo">
                    <th className="px-3 py-2 font-bold">Kategori</th>
                    <th className="px-3 py-2 text-right font-bold">Transaksi</th>
                    <th className="px-3 py-2 text-right font-bold">Pemasukan</th>
                    <th className="px-3 py-2 text-right font-bold">Pengeluaran</th>
                  </tr>
                </thead>
                <tbody>
                  {byCategory.map((row, i) => {
                    const info = CATEGORY_MAP[row.key] ?? CATEGORY_MAP.lainnya;
                    return (
                      <tr
                        key={row.key}
                        className={cn("border-t border-hairline/30", i % 2 === 0 ? "bg-platinum/70" : "bg-white")}
                      >
                        <td className="px-3 py-2.5">
                          <span className="flex items-center gap-2 font-bold text-ink">
                            <span
                              className="h-2.5 w-2.5 rounded-[2px] border border-black/20"
                              style={{ backgroundColor: info.color }}
                            />
                            {info.label}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-right tabular-nums text-muted-ink">
                          {row.count}
                        </td>
                        <td className="px-3 py-2.5 text-right font-bold tabular-nums text-indigo">
                          {row.income > 0 ? <PrivacyNumber value={row.income} /> : "—"}
                        </td>
                        <td className="px-3 py-2.5 text-right font-bold tabular-nums text-ink">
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
