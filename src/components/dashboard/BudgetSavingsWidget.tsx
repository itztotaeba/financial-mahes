"use client";

/**
 * Widget Anggaran Kategori & Target Tabungan — dua pelat chrome
 * dengan baris metrik inset platinum dan batang kemajuan amber/indigo.
 */
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Card, Badge } from "@/components/ui/primitives";
import { formatIDR } from "@/lib/utils";
import { PrivacyNumber } from "@/components/PrivacyNumber";
import { useCategoryBudgets, useSavingsGoalsData } from "@/lib/selectors";

function MetricRow({
  items,
}: {
  items: { label: string; value: React.ReactNode; tone?: string }[];
}) {
  return (
    <div className="chrome-inset mt-3 grid grid-cols-3 gap-2 !rounded-[2px] p-2.5 text-xs">
      {items.map(({ label, value, tone }) => (
        <div key={label}>
          <p className="text-[10px] font-bold uppercase tracking-chrome text-muted-ink">{label}</p>
          <p className={`mt-0.5 truncate font-bold tabular-nums ${tone ?? "text-ink"}`}>{value}</p>
        </div>
      ))}
    </div>
  );
}

function Track({ pct, fill }: { pct: number; fill: string }) {
  return (
    <div className="chrome-inset mt-3 h-2 overflow-hidden !rounded-[2px] !p-0">
      <div
        className={`h-full shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] transition-all duration-500 ${fill}`}
        style={{ width: `${Math.min(pct, 100)}%` }}
      />
    </div>
  );
}

export function BudgetSavingsWidget() {
  const { totalBudget, totalSpent, totalRemaining, overallPercentage, overallStatus, monthLabel } =
    useCategoryBudgets();
  const {
    totalTarget,
    totalCollected,
    totalRemaining: savingsRemaining,
    overallPercentage: savingsPct,
    activeCount,
  } = useSavingsGoalsData();

  if (totalBudget === 0 && totalTarget === 0) return null;

  const budgetFill =
    overallStatus === "danger" ? "bg-brandred" : overallStatus === "warning" ? "bg-navgold" : "bg-amber";

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {/* Anggaran Kategori */}
      <Card className="flex flex-col !p-0 overflow-hidden">
        <div className="chrome-label-bar">
          <span>≡ Anggaran Kategori</span>
          <Badge
            className={
              overallStatus === "danger"
                ? "bg-brandred text-white"
                : overallStatus === "warning"
                  ? "bg-navgold text-white"
                  : "bg-amber text-carbon"
            }
          >
            {overallPercentage.toFixed(0)}% terpakai
          </Badge>
        </div>
        <div className="flex flex-1 flex-col p-4">
          <p className="text-[10px] font-bold uppercase tracking-chrome text-muted-ink">{monthLabel}</p>
          <MetricRow
            items={[
              { label: "Batas", value: <PrivacyNumber value={totalBudget} /> },
              { label: "Terpakai", value: <PrivacyNumber value={totalSpent} />, tone: "text-expense" },
              {
                label: "Sisa Pagu",
                value:
                  totalRemaining < 0 ? (
                    <PrivacyNumber value={`-${formatIDR(Math.abs(totalRemaining))}`} />
                  ) : (
                    <PrivacyNumber value={totalRemaining} />
                  ),
                tone: totalRemaining < 0 ? "text-expense" : "text-indigo",
              },
            ]}
          />
          <Track pct={overallPercentage} fill={budgetFill} />
          <div className="dotted-divider mt-auto pt-3" />
          <div className="mt-3 flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-chrome text-muted-ink">
              Kontrol batas pengeluaran
            </span>
            <Link
              href="/anggaran"
              className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-chrome text-indigo hover:text-carbon"
            >
              Detail Anggaran <ArrowRight size={12} />
            </Link>
          </div>
        </div>
      </Card>

      {/* Target Tabungan */}
      <Card className="flex flex-col !p-0 overflow-hidden">
        <div className="chrome-label-bar">
          <span>≡ Target Tabungan</span>
          <Badge className="bg-palesky text-indigo">{savingsPct.toFixed(0)}% terkumpul</Badge>
        </div>
        <div className="flex flex-1 flex-col p-4">
          <p className="text-[10px] font-bold uppercase tracking-chrome text-muted-ink">
            {activeCount} target aktif
          </p>
          <MetricRow
            items={[
              { label: "Terkumpul", value: <PrivacyNumber value={totalCollected} />, tone: "text-indigo" },
              { label: "Target", value: <PrivacyNumber value={totalTarget} /> },
              { label: "Sisa", value: <PrivacyNumber value={savingsRemaining} />, tone: "text-indigo" },
            ]}
          />
          <Track pct={savingsPct} fill="bg-indigo" />
          <div className="dotted-divider mt-auto pt-3" />
          <div className="mt-3 flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-chrome text-muted-ink">
              Wujudkan target impian
            </span>
            <Link
              href="/anggaran"
              className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-chrome text-indigo hover:text-carbon"
            >
              Kelola Tabungan <ArrowRight size={12} />
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
}
