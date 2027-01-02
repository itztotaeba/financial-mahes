"use client";

/**
 * Wawasan Perilaku: donut distribusi kategori pengeluaran dalam pelat chrome.
 * Warna slice mengikuti kategori (data viz); chrome framing mengikuti DESIGN.md.
 */
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";
import { Card } from "@/components/ui/primitives";
import { formatIDR } from "@/lib/utils";
import { PrivacyNumber } from "@/components/PrivacyNumber";
import { usePrivacy } from "@/contexts/PrivacyContext";
import type { CategorySlice } from "@/lib/selectors";

export function CategoryPie({ data }: { data: CategorySlice[] }) {
  const { isPrivacyMode } = usePrivacy();
  const top = data.slice(0, 6);
  const othersValue = data.slice(6).reduce((a, b) => a + b.value, 0);
  const chartData =
    othersValue > 0
      ? [...top, { name: "Lainnya", value: othersValue, color: "#60619c", percent: 0 }]
      : top;

  return (
    <Card className="h-full !p-0 overflow-hidden">
      <div className="chrome-label-bar">
        <span>≡ Wawasan Perilaku</span>
        <span className="text-indigo">Per kategori</span>
      </div>

      <div className="flex flex-col items-center gap-4 p-4 sm:flex-row">
        <div className="relative h-44 w-44 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                innerRadius={52}
                outerRadius={80}
                paddingAngle={3}
                strokeWidth={0}
              >
                {chartData.map((slice, i) => (
                  <Cell key={i} fill={slice.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  borderRadius: 2,
                  border: "1px solid #3d4f97",
                  background: "#ffffff",
                  boxShadow: "0 2px 0 rgba(61,79,151,0.55)",
                  fontSize: 11,
                  fontFamily: "Arial, Helvetica, sans-serif",
                }}
                formatter={(value, name) => [
                  isPrivacyMode ? "Rp •••••" : formatIDR(Number(value)),
                  String(name),
                ]}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 grid place-items-center">
            <div className="text-center">
              <p className="text-[10px] font-bold uppercase tracking-chrome text-muted-ink">Total</p>
              <p className="max-w-[90px] truncate text-sm font-black text-ink">
                <PrivacyNumber value={chartData.reduce((a, b) => a + b.value, 0)} />
              </p>
            </div>
          </div>
        </div>

        <ul className="w-full space-y-1.5">
          {chartData.map((slice) => (
            <li key={slice.name} className="flex items-center justify-between gap-2 text-xs">
              <span className="flex min-w-0 items-center gap-2">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-[2px] border border-black/20"
                  style={{ backgroundColor: slice.color }}
                />
                <span className="truncate text-ink">{slice.name}</span>
              </span>
              <span className="shrink-0 font-bold tabular-nums text-indigo">
                {slice.percent ? `${slice.percent.toFixed(0)}%` : "—"}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
