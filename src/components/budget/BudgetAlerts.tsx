"use client";

/**
 * Peringatan anggaran per kategori — pelat chrome dengan label bar
 * berwarna sesuai level: over (brand red), prominent (nav gold), soft (amber).
 */
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Card, Badge, Button } from "@/components/ui/primitives";
import { PrivacyNumber } from "@/components/PrivacyNumber";
import type { BudgetStatus } from "@/types";
import { useCategoryBudgets } from "@/lib/selectors";

interface BudgetAlertsProps {
  compact?: boolean;
  limit?: number;
  month?: string;
}

const LEVEL_STYLE: Record<
  Exclude<BudgetStatus["alertLevel"], "none">,
  { bar: string; badge: string; title: string }
> = {
  over: {
    bar: "bg-brandred text-white",
    badge: "bg-white text-brandred",
    title: "🚨 Melebihi Anggaran",
  },
  prominent: {
    bar: "bg-navgold text-white",
    badge: "bg-white text-navgold",
    title: "⚡ Waspada (90%+)",
  },
  soft: {
    bar: "bg-amber text-carbon",
    badge: "bg-carbon text-amber",
    title: "⚠ Perhatian (80%)",
  },
};

export function BudgetAlerts({ compact = false, limit, month }: BudgetAlertsProps) {
  const { alerts, totalBudget } = useCategoryBudgets(month);

  if (totalBudget === 0) return null;

  if (alerts.length === 0) {
    if (compact) return null;
    return (
      <Card className="!p-0 overflow-hidden">
        <div className="chrome-label-bar">
          <span>≡ Semua Anggaran Terkendali</span>
          <span className="text-indigo">&lt; 80%</span>
        </div>
        <p className="p-4 text-xs text-muted-ink">
          Seluruh kategori pengeluaran Anda masih berada di bawah 80% dari batas anggaran bulanan.
        </p>
      </Card>
    );
  }

  const displayAlerts = limit ? alerts.slice(0, limit) : alerts;

  return (
    <div className="space-y-3">
      {displayAlerts.map((item) => {
        const s = LEVEL_STYLE[item.alertLevel as Exclude<BudgetStatus["alertLevel"], "none">];
        const overAmount = item.spentAmount - item.budgetAmount;
        return (
          <Card key={item.category} className="!p-0 overflow-hidden">
            <div
              className={`flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 text-[11px] font-bold uppercase tracking-chrome shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] ${s.bar}`}
            >
              <span>
                {s.title} · {item.categoryLabel}
              </span>
              <Badge className={`${s.badge} tabular-nums`}>
                {item.usagePercentage.toFixed(0)}% terpakai
              </Badge>
            </div>

            <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-relaxed text-ink">
                Pengeluaran mencapai{" "}
                <b className="text-expense">
                  <PrivacyNumber value={item.spentAmount} />
                </b>{" "}
                dari batas{" "}
                <b>
                  <PrivacyNumber value={item.budgetAmount} />
                </b>
                {item.alertLevel === "over" ? (
                  <>
                    {" "}
                    — melebihi anggaran sebesar{" "}
                    <b className="text-expense">
                      +<PrivacyNumber value={overAmount} />
                    </b>
                    .
                  </>
                ) : (
                  <>
                    {" "}
                    — sisa anggaran{" "}
                    <b>
                      <PrivacyNumber value={item.remainingAmount} />
                    </b>
                    .
                  </>
                )}
              </p>
              <Link href="/anggaran" className="shrink-0 self-end sm:self-center">
                <Button variant={item.alertLevel === "over" ? "danger" : "outline"} className="px-3 py-1.5">
                  {item.alertLevel === "over" ? "Atur Anggaran" : "Cek Detail"} <ArrowRight size={12} />
                </Button>
              </Link>
            </div>

            <div className="px-4 pb-4">
              <div className="chrome-inset h-2 overflow-hidden !rounded-[2px] !p-0">
                <div
                  className={`h-full transition-all duration-500 ${
                    item.alertLevel === "over"
                      ? "bg-brandred"
                      : item.alertLevel === "prominent"
                        ? "bg-navgold"
                        : "bg-amber"
                  }`}
                  style={{ width: `${Math.min(item.usagePercentage, 100)}%` }}
                />
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
