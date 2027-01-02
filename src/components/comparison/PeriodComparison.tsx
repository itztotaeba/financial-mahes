"use client";

/**
 * Perbandingan Periode (MoM & YoY) — pelat chrome: tiga panel periode,
 * grafik batang indigo/carbon/amber, tabel ringkasan dengan badge delta.
 * Semantik delta: naik baik / turun baik = nav-gold; buruk = brand red.
 */
import { useState } from "react";
import { ArrowUpRight, ArrowDownRight, Calendar, Minus } from "lucide-react";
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
import { Card, Badge } from "@/components/ui/primitives";
import { cn, formatIDR, formatIDRCompact, todayISO, dateOnly } from "@/lib/utils";
import { usePeriodComparison } from "@/lib/selectors";
import { PrivacyNumber } from "@/components/PrivacyNumber";
import { usePrivacy } from "@/contexts/PrivacyContext";
import type { PeriodSummary } from "@/types";

interface PeriodComparisonProps {
  initialMonth?: string;
}

function DeltaBadge({ diff, pct, goodWhenUp }: { diff: number; pct: number; goodWhenUp: boolean }) {
  const { isPrivacyMode } = usePrivacy();
  if (diff === 0) {
    return (
      <span className="inline-flex items-center gap-1 rounded-[2px] border border-hairline bg-platinum px-2 py-0.5 text-[10px] font-bold text-muted-ink">
        <Minus size={10} /> 0%
      </span>
    );
  }
  const up = diff > 0;
  const good = up === goodWhenUp;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-[2px] border px-2 py-0.5 text-[10px] font-bold tabular-nums",
        good ? "border-[#b57f1d] bg-amber/25 text-navgold" : "border-brandred bg-brandred/10 text-expense"
      )}
    >
      {up ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />}
      {up ? "+" : ""}
      {isPrivacyMode ? "•••••" : formatIDR(diff)} ({pct.toFixed(1)}%)
    </span>
  );
}

function PeriodPanel({
  title,
  period,
  raised,
}: {
  title: string;
  period: PeriodSummary;
  raised?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-[4px] border p-3",
        raised
          ? "border-indigo bg-periwinkle shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_2px_0_rgba(61,79,151,0.55)]"
          : "border-hairline bg-platinum shadow-[inset_0_1px_2px_rgba(33,36,46,0.2)]"
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-chrome text-ink">{title}</span>
        <span className="text-[10px] font-bold uppercase tracking-chrome text-muted-ink">
          {period.periodLabel}
        </span>
      </div>
      <div className="mt-2.5 space-y-1.5 text-xs">
        <div className="flex justify-between">
          <span className="text-muted-ink">Pemasukan:</span>
          <span className="font-bold tabular-nums text-indigo">
            <PrivacyNumber value={period.income} />
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-ink">Pengeluaran:</span>
          <span className="font-bold tabular-nums text-ink">
            <PrivacyNumber value={period.expense} />
          </span>
        </div>
        <div className="dotted-divider flex justify-between pt-1.5">
          <span className="font-bold text-ink">Arus Bersih:</span>
          <span className={cn("font-bold tabular-nums", period.net >= 0 ? "text-indigo" : "text-expense")}>
            <PrivacyNumber value={period.net} />
          </span>
        </div>
      </div>
    </div>
  );
}

export function PeriodComparison({ initialMonth }: PeriodComparisonProps) {
  const [selectedMonth, setSelectedMonth] = useState<string>(
    initialMonth || dateOnly(todayISO()).slice(0, 7)
  );

  const { isPrivacyMode } = usePrivacy();
  const data = usePeriodComparison(selectedMonth);
  const {
    current,
    prevMonth,
    sameMonthLastYear,
    momIncomeDiff,
    momIncomePct,
    momExpenseDiff,
    momExpensePct,
    yoyIncomeDiff,
    yoyIncomePct,
    yoyExpenseDiff,
    yoyExpensePct,
  } = data;

  const chartData = [sameMonthLastYear, prevMonth, current].map((p) => ({
    period: p.shortLabel,
    fullLabel: p.periodLabel,
    Pemasukan: p.income,
    Pengeluaran: p.expense,
    "Arus Bersih": p.net,
  }));

  const netPct = (pastNet: number) => {
    const diff = current.net - pastNet;
    return pastNet !== 0 ? (diff / Math.abs(pastNet)) * 100 : diff > 0 ? 100 : diff < 0 ? -100 : 0;
  };

  return (
    <div className="space-y-4">
      {/* Header + pemilih periode + panel sorotan. */}
      <Card className="!p-0 overflow-hidden">
        <div className="chrome-label-bar">
          <span>≡ Perbandingan Periode</span>
          <Badge className="bg-palesky text-indigo">MoM & YoY</Badge>
        </div>
        <div className="p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-ink">
              Bandingkan performa keuangan bulan ini dengan bulan lalu dan tahun lalu.
            </p>
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-chrome text-indigo">
                <Calendar size={13} /> Periode Basis:
              </span>
              <input
                type="month"
                value={selectedMonth}
                onChange={(e) => {
                  if (e.target.value) setSelectedMonth(e.target.value);
                }}
                aria-label="Periode basis"
                className="chrome-chip px-2 py-1.5 text-[11px] font-bold text-ink outline-none focus:border-indigo"
              />
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <PeriodPanel title="Bulan Ini" period={current} raised />
            <PeriodPanel title="Bulan Lalu" period={prevMonth} />
            <PeriodPanel title="Tahun Lalu" period={sameMonthLastYear} />
          </div>
        </div>
      </Card>

      {/* Grafik perbandingan. */}
      <Card className="!p-0 overflow-hidden">
        <div className="chrome-label-bar">
          <span>≡ Grafik Perbandingan Periode</span>
        </div>
        <div className="h-72 w-full p-3 sm:h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 12, right: 12, left: -4, bottom: 0 }}>
              <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#5a5f8c55" />
              <XAxis
                dataKey="period"
                tick={{ fontSize: 11, fill: "#3d4f97", fontFamily: "Arial, Helvetica, sans-serif" }}
                axisLine={{ stroke: "#3d4f97" }}
                tickLine={false}
              />
              <YAxis
                tickFormatter={(v: number) => (isPrivacyMode ? "•••" : formatIDRCompact(v))}
                tick={{ fontSize: 10, fill: "#3d4f97", fontFamily: "Arial, Helvetica, sans-serif" }}
                axisLine={false}
                tickLine={false}
                width={70}
              />
              <Tooltip
                cursor={{ fill: "#9fbee733" }}
                contentStyle={{
                  borderRadius: 2,
                  border: "1px solid #3d4f97",
                  background: "#ffffff",
                  boxShadow: "0 2px 0 rgba(61,79,151,0.55)",
                  fontSize: 11,
                  fontFamily: "Arial, Helvetica, sans-serif",
                }}
                formatter={(value) => (isPrivacyMode ? "Rp •••••" : formatIDR(Number(value)))}
                labelFormatter={(_, payload) => payload?.[0]?.payload?.fullLabel || ""}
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
              <Bar dataKey="Pemasukan" fill="#3d4f97" maxBarSize={32} />
              <Bar dataKey="Pengeluaran" fill="#21242e" maxBarSize={32} />
              <Bar dataKey="Arus Bersih" fill="#ecab37" maxBarSize={32} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Tabel ringkasan. */}
      <Card className="!p-0 overflow-hidden">
        <div className="chrome-label-bar">
          <span>≡ Tabel Ringkasan Perbandingan</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-xs">
            <thead>
              <tr className="bg-palesky text-[10px] uppercase tracking-chrome text-indigo">
                <th className="px-3 py-2 font-bold">Metrik Finansial</th>
                <th className="px-3 py-2 text-right font-bold">Bulan Ini ({current.shortLabel})</th>
                <th className="px-3 py-2 text-right font-bold">Bulan Lalu ({prevMonth.shortLabel})</th>
                <th className="px-3 py-2 text-right font-bold">Perubahan MoM</th>
                <th className="px-3 py-2 text-right font-bold">Tahun Lalu ({sameMonthLastYear.shortLabel})</th>
                <th className="px-3 py-2 text-right font-bold">Perubahan YoY</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-hairline/30 bg-platinum/70">
                <td className="px-3 py-2.5 font-bold text-ink">
                  <span className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-[2px] bg-indigo" /> Total Pemasukan
                  </span>
                </td>
                <td className="px-3 py-2.5 text-right font-bold tabular-nums text-indigo">
                  <PrivacyNumber value={current.income} />
                </td>
                <td className="px-3 py-2.5 text-right tabular-nums text-muted-ink">
                  <PrivacyNumber value={prevMonth.income} />
                </td>
                <td className="px-3 py-2.5 text-right">
                  <DeltaBadge diff={momIncomeDiff} pct={momIncomePct} goodWhenUp />
                </td>
                <td className="px-3 py-2.5 text-right tabular-nums text-muted-ink">
                  <PrivacyNumber value={sameMonthLastYear.income} />
                </td>
                <td className="px-3 py-2.5 text-right">
                  <DeltaBadge diff={yoyIncomeDiff} pct={yoyIncomePct} goodWhenUp />
                </td>
              </tr>

              <tr className="border-t border-hairline/30 bg-white">
                <td className="px-3 py-2.5 font-bold text-ink">
                  <span className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-[2px] bg-carbon" /> Total Pengeluaran
                  </span>
                </td>
                <td className="px-3 py-2.5 text-right font-bold tabular-nums text-ink">
                  <PrivacyNumber value={current.expense} />
                </td>
                <td className="px-3 py-2.5 text-right tabular-nums text-muted-ink">
                  <PrivacyNumber value={prevMonth.expense} />
                </td>
                <td className="px-3 py-2.5 text-right">
                  <DeltaBadge diff={momExpenseDiff} pct={momExpensePct} goodWhenUp={false} />
                </td>
                <td className="px-3 py-2.5 text-right tabular-nums text-muted-ink">
                  <PrivacyNumber value={sameMonthLastYear.expense} />
                </td>
                <td className="px-3 py-2.5 text-right">
                  <DeltaBadge diff={yoyExpenseDiff} pct={yoyExpensePct} goodWhenUp={false} />
                </td>
              </tr>

              <tr className="border-t border-hairline/30 bg-platinum/70">
                <td className="px-3 py-2.5 font-bold text-ink">
                  <span className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-[2px] bg-amber" /> Arus Kas Bersih (Tabungan)
                  </span>
                </td>
                <td
                  className={cn(
                    "px-3 py-2.5 text-right font-bold tabular-nums",
                    current.net >= 0 ? "text-indigo" : "text-expense"
                  )}
                >
                  <PrivacyNumber value={current.net} />
                </td>
                <td className="px-3 py-2.5 text-right tabular-nums text-muted-ink">
                  <PrivacyNumber value={prevMonth.net} />
                </td>
                <td className="px-3 py-2.5 text-right">
                  <DeltaBadge diff={current.net - prevMonth.net} pct={netPct(prevMonth.net)} goodWhenUp />
                </td>
                <td className="px-3 py-2.5 text-right tabular-nums text-muted-ink">
                  <PrivacyNumber value={sameMonthLastYear.net} />
                </td>
                <td className="px-3 py-2.5 text-right">
                  <DeltaBadge
                    diff={current.net - sameMonthLastYear.net}
                    pct={netPct(sameMonthLastYear.net)}
                    goodWhenUp
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
