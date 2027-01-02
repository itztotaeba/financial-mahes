"use client";

/**
 * Grafik Cashflow 30 hari terakhir (recharts) dalam pelat chrome.
 * Batang: pemasukan chrome-indigo, pengeluaran carbon. Mode privasi
 * menyamarkan label sumbu Y & tooltip menjadi "Rp •••••".
 */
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
import { Card } from "@/components/ui/primitives";
import { formatIDR } from "@/lib/utils";
import { usePrivacy } from "@/contexts/PrivacyContext";
import type { DayPoint } from "@/lib/selectors";

const PRIVACY_MASK = "Rp •••••";

const tooltipStyle: React.CSSProperties = {
  borderRadius: 2,
  border: "1px solid #3d4f97",
  background: "#ffffff",
  boxShadow: "0 2px 0 rgba(61,79,151,0.55)",
  fontSize: 11,
  fontFamily: "Arial, Helvetica, sans-serif",
};

export function CashflowChart({ data }: { data: DayPoint[] }) {
  const { isPrivacyMode } = usePrivacy();

  return (
    <Card className="h-full !p-0 overflow-hidden">
      <div className="chrome-label-bar">
        <span>≡ Arus Kas Harian</span>
        <span className="text-indigo">30 hari terakhir</span>
      </div>

      <div className="h-64 w-full p-3 sm:h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 4, right: 4, left: -8, bottom: 0 }}>
            <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#5a5f8c55" />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 10, fill: "#3d4f97", fontFamily: "Arial, Helvetica, sans-serif" }}
              axisLine={{ stroke: "#3d4f97" }}
              tickLine={false}
              interval="preserveStartEnd"
              minTickGap={24}
            />
            <YAxis
              tickFormatter={(v: number) => (isPrivacyMode ? PRIVACY_MASK : formatIDR(v))}
              tick={{ fontSize: 10, fill: "#3d4f97", fontFamily: "Arial, Helvetica, sans-serif" }}
              axisLine={false}
              tickLine={false}
              width={64}
            />
            <Tooltip
              cursor={{ fill: "#9fbee733" }}
              contentStyle={tooltipStyle}
              formatter={(value, name) => [
                isPrivacyMode ? PRIVACY_MASK : formatIDR(Number(value)),
                name === "income" ? "Pemasukan" : "Pengeluaran",
              ]}
              labelFormatter={(label) => `Tanggal ${String(label)}`}
            />
            <Legend
              formatter={(value) => (
                <span style={{ fontSize: 11, fontWeight: 700, color: "#21242e", textTransform: "uppercase", letterSpacing: 0.5 }}>
                  {value === "income" ? "Pemasukan" : "Pengeluaran"}
                </span>
              )}
              iconType="circle"
              iconSize={8}
            />
            <Bar dataKey="income" fill="#3d4f97" maxBarSize={10} />
            <Bar dataKey="expense" fill="#21242e" maxBarSize={10} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
