"use client";

/**
 * Modal Batas Anggaran Bulanan — dialog chrome: kepala carbon, chip kategori,
 * field inset, preset amber, submit signal.
 */
import { useState, useEffect } from "react";
import { X, Check, DollarSign } from "lucide-react";
import { Button, Input, Label } from "@/components/ui/primitives";
import { cn, formatIDR } from "@/lib/utils";
import { useFinanceStore } from "@/store/useFinanceStore";
import { CATEGORY_MAP, EXPENSE_CATEGORIES } from "@/types";

interface BudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialCategory?: string;
  initialAmount?: number;
  month?: string;
}

const PRESET_AMOUNTS = [250_000, 500_000, 1_000_000, 2_000_000, 5_000_000];

export function BudgetModal({
  isOpen,
  onClose,
  initialCategory,
  initialAmount = 0,
  month,
}: BudgetModalProps) {
  const [selectedCategory, setSelectedCategory] = useState(
    initialCategory || EXPENSE_CATEGORIES[0]
  );
  const [amountStr, setAmountStr] = useState(initialAmount ? String(initialAmount) : "");
  const [saving, setSaving] = useState(false);

  const setCategoryBudget = useFinanceStore((s) => s.setCategoryBudget);

  useEffect(() => {
    if (isOpen) {
      setSelectedCategory(initialCategory || EXPENSE_CATEGORIES[0]);
      setAmountStr(initialAmount ? String(initialAmount) : "");
    }
  }, [isOpen, initialCategory, initialAmount]);

  if (!isOpen) return null;

  const numericAmount = Math.max(0, parseInt(amountStr.replace(/\D/g, ""), 10) || 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await setCategoryBudget(selectedCategory, numericAmount, month);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const handleAddPreset = (addon: number) => {
    setAmountStr(String(numericAmount + addon));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-carbon/60" onClick={onClose} aria-hidden />

      <div className="glass-card relative w-full max-w-md overflow-hidden">
        <div className="carbon-slab halftone flex items-center justify-between border-x-0 border-t-0 px-4 py-3">
          <div>
            <h3 className="text-xs font-black uppercase tracking-chrome text-white">
              Batas Anggaran Bulanan
            </h3>
            <p className="text-[10px] text-palesky/80">
              {month ? `Bulan ${month}` : "Anggaran standar setiap bulan"}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Tutup"
            className="grid h-7 w-7 place-items-center rounded-[2px] border border-hairline bg-white text-ink shadow-chip hover:bg-palesky"
          >
            <X size={14} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-4">
          <div>
            <Label>Kategori Pengeluaran</Label>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {EXPENSE_CATEGORIES.map((catKey) => {
                const info = CATEGORY_MAP[catKey];
                const CatIcon = info?.icon || DollarSign;
                const isSelected = selectedCategory === catKey;
                return (
                  <button
                    key={catKey}
                    type="button"
                    onClick={() => setSelectedCategory(catKey)}
                    className={cn(
                      "flex flex-col items-center justify-center gap-1 rounded-[2px] border p-2.5 text-[10px] font-bold uppercase tracking-chrome transition-all active:translate-y-px",
                      isSelected
                        ? "border-[#b57f1d] bg-amber text-carbon shadow-chip"
                        : "border-hairline bg-white text-indigo hover:bg-palesky"
                    )}
                  >
                    <CatIcon size={15} />
                    <span className="max-w-[70px] truncate">{info?.label || catKey}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <Label className="mb-0">Batas Anggaran (Rp)</Label>
              {numericAmount > 0 && (
                <span className="text-xs font-bold tabular-nums text-indigo">
                  {formatIDR(numericAmount)}
                </span>
              )}
            </div>
            <Input
              type="text"
              inputMode="numeric"
              placeholder="Contoh: 1.500.000"
              value={amountStr ? Number(amountStr).toLocaleString("id-ID") : ""}
              onChange={(e) => setAmountStr(e.target.value.replace(/\D/g, ""))}
              className="text-sm font-bold tabular-nums"
              autoFocus
            />
          </div>

          <div>
            <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-chrome text-muted-ink">
              Tambah nominal cepat:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {PRESET_AMOUNTS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => handleAddPreset(p)}
                  className="rounded-[2px] border border-hairline bg-white px-2.5 py-1 text-[11px] font-bold tabular-nums text-indigo shadow-chip hover:bg-palesky"
                >
                  +{formatIDR(p).replace(",00", "")}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setAmountStr("")}
                className="rounded-[2px] border border-hairline bg-white px-2.5 py-1 text-[11px] font-bold uppercase tracking-chrome text-expense shadow-chip hover:bg-brandred hover:text-white"
              >
                Reset
              </button>
            </div>
          </div>

          <div className="dotted-divider flex items-center justify-end gap-2 pt-3">
            <Button type="button" variant="ghost" onClick={onClose} disabled={saving}>
              Batal
            </Button>
            <Button variant="submit" type="submit" disabled={saving}>
              <Check size={14} />
              {saving ? "Menyimpan…" : "Simpan Anggaran"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
