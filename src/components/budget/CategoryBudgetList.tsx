"use client";

/**
 * Daftar Anggaran per Kategori — pelat chrome: ringkasan metrik inset,
 * baris kategori platinum/putih dengan batang kemajuan
 * (indigo = aman, nav-gold = waspada, brand red = bahaya).
 */
import { useState } from "react";
import { Plus, Edit2, CheckCircle2, AlertTriangle, AlertCircle } from "lucide-react";
import { Card, Button, Badge } from "@/components/ui/primitives";
import { cn, formatIDR } from "@/lib/utils";
import { usePrivacy } from "@/contexts/PrivacyContext";
import { PrivacyNumber } from "@/components/PrivacyNumber";
import { CATEGORY_MAP } from "@/types";
import { useCategoryBudgets } from "@/lib/selectors";
import { BudgetModal } from "./BudgetModal";

interface CategoryBudgetListProps {
  month?: string;
}

const STATUS_FILL: Record<"safe" | "warning" | "danger", string> = {
  safe: "bg-indigo",
  warning: "bg-navgold",
  danger: "bg-brandred",
};

const STATUS_TEXT: Record<"safe" | "warning" | "danger", string> = {
  safe: "text-indigo",
  warning: "text-navgold",
  danger: "text-expense",
};

export function CategoryBudgetList({ month }: CategoryBudgetListProps) {
  const { isPrivacyMode } = usePrivacy();
  const {
    categories,
    totalBudget,
    totalSpent,
    totalRemaining,
    overallPercentage,
    overallStatus,
    monthLabel,
  } = useCategoryBudgets(month);

  const [modalOpen, setModalOpen] = useState(false);
  const [targetCategory, setTargetCategory] = useState<string | undefined>(undefined);
  const [targetAmount, setTargetAmount] = useState<number>(0);

  const handleEditCategory = (catKey: string, currentBudget: number) => {
    setTargetCategory(catKey);
    setTargetAmount(currentBudget);
    setModalOpen(true);
  };

  const handleOpenNew = () => {
    setTargetCategory(undefined);
    setTargetAmount(0);
    setModalOpen(true);
  };

  const getStatusBadge = (status: "safe" | "warning" | "danger", usagePct: number) => {
    if (usagePct === 0) {
      return <Badge className="border border-hairline bg-platinum text-muted-ink">Belum Terpakai</Badge>;
    }
    if (status === "safe") {
      return (
        <Badge className="border border-indigo/40 bg-palesky text-indigo">
          <CheckCircle2 size={11} /> Aman (≤70%)
        </Badge>
      );
    }
    if (status === "warning") {
      return (
        <Badge className="border border-[#b57f1d] bg-amber text-carbon">
          <AlertTriangle size={11} /> Mendekati Batas
        </Badge>
      );
    }
    return (
      <Badge className="bg-brandred text-white">
        <AlertCircle size={11} /> {usagePct >= 100 ? "Melebihi Anggaran" : "Peringatan (>90%)"}
      </Badge>
    );
  };

  return (
    <div className="space-y-4">
      {/* Ringkasan akumulasi anggaran bulanan. */}
      <Card className="!p-0 overflow-hidden">
        <div className="chrome-label-bar">
          <span>≡ Ringkasan Anggaran Bulanan</span>
          <Badge className="bg-palesky text-indigo">{monthLabel}</Badge>
        </div>
        <div className="p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-ink">
              Kontrol pengeluaran per kategori untuk menjaga kesehatan finansial Anda.
            </p>
            <Button onClick={handleOpenNew} className="shrink-0">
              <Plus size={14} /> Atur Anggaran
            </Button>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="chrome-inset !rounded-[2px] p-3">
              <p className="text-[10px] font-bold uppercase tracking-chrome text-muted-ink">Total Anggaran</p>
              <p className="mt-1 text-sm font-bold tabular-nums text-ink">
                <PrivacyNumber value={totalBudget} />
              </p>
              <p className="mt-0.5 text-[10px] text-muted-ink">Batas yang ditetapkan</p>
            </div>

            <div className="chrome-inset !rounded-[2px] p-3">
              <p className="text-[10px] font-bold uppercase tracking-chrome text-muted-ink">Total Terpakai</p>
              <p className="mt-1 text-sm font-bold tabular-nums text-ink">
                <PrivacyNumber value={totalSpent} />
              </p>
              <p className="mt-0.5 text-[10px] text-muted-ink">Pengeluaran bulan ini</p>
            </div>

            <div className="chrome-inset !rounded-[2px] p-3">
              <p className="text-[10px] font-bold uppercase tracking-chrome text-muted-ink">Sisa Anggaran</p>
              <p
                className={cn(
                  "mt-1 text-sm font-bold tabular-nums",
                  totalRemaining < 0 ? "text-expense" : "text-indigo"
                )}
              >
                {totalRemaining < 0
                  ? `-${isPrivacyMode ? "•••••" : formatIDR(Math.abs(totalRemaining))}`
                  : <PrivacyNumber value={totalRemaining} />}
              </p>
              <p className="mt-0.5 text-[10px] text-muted-ink">
                {totalRemaining < 0 ? "Melebihi pagu" : "Dana masih tersedia"}
              </p>
            </div>

            <div className="chrome-inset !rounded-[2px] p-3">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-bold uppercase tracking-chrome text-muted-ink">Pemakaian</p>
                <span className={cn("text-[11px] font-bold tabular-nums", STATUS_TEXT[overallStatus])}>
                  {overallPercentage.toFixed(1)}%
                </span>
              </div>
              <div className="chrome-inset mt-2.5 h-2 overflow-hidden !rounded-[2px] !border-hairline/60 !p-0">
                <div
                  className={cn("h-full transition-all duration-500", STATUS_FILL[overallStatus])}
                  style={{ width: `${Math.min(overallPercentage, 100)}%` }}
                />
              </div>
              <p className="mt-1.5 truncate text-[10px] text-muted-ink">
                {overallStatus === "safe"
                  ? "Kondisi sangat sehat"
                  : overallStatus === "warning"
                  ? "Mendekati limit anggaran"
                  : "Perlu penghematan segera"}
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Daftar kategori. */}
      <Card className="!p-0 overflow-hidden">
        <div className="chrome-label-bar">
          <span>≡ Daftar Anggaran per Kategori</span>
          <span className="hidden items-center gap-3 text-[10px] sm:flex">
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-[2px] bg-indigo" /> ≤70%</span>
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-[2px] bg-navgold" /> 71–90%</span>
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-[2px] bg-brandred" /> &gt;90%</span>
          </span>
        </div>

        <div className="space-y-2.5 p-4">
          {categories.map((item) => {
            const catInfo = CATEGORY_MAP[item.category] || CATEGORY_MAP.lainnya;
            const Icon = catInfo.icon;
            const hasBudget = item.budgetAmount > 0;
            const isOverBudget = item.spentAmount > item.budgetAmount && hasBudget;

            return (
              <div
                key={item.category}
                className="rounded-[4px] border border-hairline bg-platinum/70 p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] transition-colors hover:bg-white"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[2px] border border-indigo/40 bg-palesky text-indigo">
                      <Icon size={16} />
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-xs font-bold uppercase tracking-chrome text-ink">
                          {item.categoryLabel}
                        </h4>
                        {hasBudget ? (
                          getStatusBadge(item.status, item.usagePercentage)
                        ) : (
                          <Badge className="border border-hairline bg-white text-muted-ink">Belum Ditentukan</Badge>
                        )}
                      </div>
                      <p className="mt-0.5 text-[11px] text-muted-ink">
                        {hasBudget
                          ? `Batas bulanan: ${isPrivacyMode ? "Rp •••••" : formatIDR(item.budgetAmount)}`
                          : "Klik 'Atur Batas' untuk mulai menetapkan pagu anggaran"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 sm:justify-end">
                    <div className="text-right">
                      <div className="text-[10px] font-bold uppercase tracking-chrome text-muted-ink">
                        Terpakai / Sisa
                      </div>
                      <div className="text-xs font-bold tabular-nums">
                        <span className="text-ink">
                          <PrivacyNumber value={item.spentAmount} />
                        </span>
                        {hasBudget && (
                          <>
                            <span className="mx-1 text-muted-ink">/</span>
                            <span className={isOverBudget ? "text-expense" : "text-indigo"}>
                              {isOverBudget
                                ? `Over ${isPrivacyMode ? "•••••" : formatIDR(Math.abs(item.remainingAmount))}`
                                : `Sisa ${isPrivacyMode ? "•••••" : formatIDR(item.remainingAmount)}`}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <Button variant="outline" onClick={() => handleEditCategory(item.category, item.budgetAmount)}>
                      <Edit2 size={12} />
                      <span className="hidden sm:inline">{hasBudget ? "Ubah" : "Atur Batas"}</span>
                    </Button>
                  </div>
                </div>

                {hasBudget ? (
                  <div className="mt-3">
                    <div className="mb-1 flex items-center justify-between text-[11px]">
                      <span className="font-bold uppercase tracking-chrome text-muted-ink">
                        Persentase Pemakaian
                      </span>
                      <span className={cn("font-bold tabular-nums", STATUS_TEXT[item.status])}>
                        {item.usagePercentage.toFixed(1)}%
                      </span>
                    </div>
                    <div className="chrome-inset h-2.5 overflow-hidden !rounded-[2px] !p-0">
                      <div
                        className={cn("h-full transition-all duration-500", STATUS_FILL[item.status])}
                        style={{ width: `${Math.min(item.usagePercentage, 100)}%` }}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="mt-3 flex items-center justify-between rounded-[2px] bg-white/70 px-3 py-1.5 text-[11px] text-muted-ink">
                    <span>
                      Pengeluaran tercatat: <PrivacyNumber value={item.spentAmount} />
                    </span>
                    <button
                      onClick={() => handleEditCategory(item.category, item.budgetAmount)}
                      className="font-bold uppercase tracking-chrome text-indigo hover:text-carbon"
                    >
                      + Pasang batas anggaran
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      <BudgetModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initialCategory={targetCategory}
        initialAmount={targetAmount}
        month={month}
      />
    </div>
  );
}
