"use client";

/**
 * Halaman Anggaran & Kontrol — tab chrome (Anggaran / Tabungan / Perbandingan)
 * + pemilih bulan, konten fitur tetap sama.
 */
import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { useFinanceStore } from "@/store/useFinanceStore";
import { BudgetAlerts } from "@/components/budget/BudgetAlerts";
import { CategoryBudgetList } from "@/components/budget/CategoryBudgetList";
import { SavingsGoalsSection } from "@/components/savings/SavingsGoalsSection";
import { PeriodComparison } from "@/components/comparison/PeriodComparison";
import { PieChart, Target, BarChart2, Calendar } from "lucide-react";
import { cn, todayISO, dateOnly } from "@/lib/utils";

type TabKey = "anggaran" | "tabungan" | "perbandingan";

const TABS: { key: TabKey; label: string; icon: React.ElementType }[] = [
  { key: "anggaran", label: "Anggaran Kategori", icon: PieChart },
  { key: "tabungan", label: "Target Tabungan", icon: Target },
  { key: "perbandingan", label: "Perbandingan Periode", icon: BarChart2 },
];

export default function AnggaranPage() {
  const hydrated = useFinanceStore((s) => s.hydrated);
  const [activeTab, setActiveTab] = useState<TabKey>("anggaran");
  const [selectedMonth, setSelectedMonth] = useState<string>(
    dateOnly(todayISO()).slice(0, 7)
  );

  return (
    <>
      <Header
        title="Anggaran & Kontrol"
        subtitle="Kelola batas anggaran per kategori, target tabungan & perbandingan periode"
      />

      {!hydrated ? (
        <div className="grid min-h-[50vh] place-items-center text-xs font-bold uppercase tracking-chrome text-indigo">
          Memuat data anggaran…
        </div>
      ) : (
        <div className="space-y-4">
          {/* Tab chrome + pemilih bulan. */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="glass-card flex flex-wrap items-center gap-1 !p-1">
              {TABS.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => setActiveTab(key)}
                  className={cn(
                    "flex items-center gap-1.5 rounded-[2px] border px-3 py-2 text-[11px] font-bold uppercase tracking-chrome transition-all active:translate-y-px",
                    activeTab === key
                      ? "border-[#b57f1d] bg-amber text-carbon shadow-chip"
                      : "border-transparent text-indigo hover:bg-palesky"
                  )}
                >
                  <Icon size={13} />
                  {label}
                </button>
              ))}
            </div>

            {activeTab !== "tabungan" && (
              <div className="flex items-center gap-2 self-end sm:self-auto">
                <span className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-chrome text-indigo">
                  <Calendar size={13} /> Bulan:
                </span>
                <input
                  type="month"
                  value={selectedMonth}
                  onChange={(e) => {
                    if (e.target.value) setSelectedMonth(e.target.value);
                  }}
                  aria-label="Pilih bulan"
                  className="chrome-chip px-2 py-1.5 text-[11px] font-bold text-ink outline-none focus:border-indigo"
                />
              </div>
            )}
          </div>

          {activeTab === "anggaran" && (
            <div className="space-y-4">
              <BudgetAlerts month={selectedMonth} />
              <CategoryBudgetList month={selectedMonth} />
            </div>
          )}

          {activeTab === "tabungan" && (
            <div className="space-y-4">
              <SavingsGoalsSection />
            </div>
          )}

          {activeTab === "perbandingan" && (
            <div className="space-y-4">
              <PeriodComparison initialMonth={selectedMonth} />
            </div>
          )}
        </div>
      )}
    </>
  );
}
