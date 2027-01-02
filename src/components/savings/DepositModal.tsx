"use client";

/**
 * Modal Setor Tabungan — dialog chrome: ringkasan inset, preset amber,
 * submit signal. Logika setor tidak berubah.
 */
import { useState } from "react";
import { X, Check } from "lucide-react";
import { Button, Input, Label } from "@/components/ui/primitives";
import { formatIDR } from "@/lib/utils";
import { usePrivacy } from "@/contexts/PrivacyContext";
import { PrivacyNumber } from "@/components/PrivacyNumber";
import { useFinanceStore } from "@/store/useFinanceStore";
import type { SavingsGoal } from "@/types";

interface DepositModalProps {
  isOpen: boolean;
  onClose: () => void;
  goal: SavingsGoal | null;
}

const DEPOSIT_PRESETS = [50_000, 100_000, 250_000, 500_000, 1_000_000];

export function DepositModal({ isOpen, onClose, goal }: DepositModalProps) {
  const isP = usePrivacy().isPrivacyMode;
  const [amountStr, setAmountStr] = useState("");
  const [saving, setSaving] = useState(false);

  const depositToGoal = useFinanceStore((s) => s.depositToGoal);

  if (!isOpen || !goal) return null;

  const depositAmount = Math.max(0, parseInt(amountStr.replace(/\D/g, ""), 10) || 0);
  const remainingNeeded = Math.max(0, goal.targetAmount - goal.currentAmount);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (depositAmount <= 0) return;

    setSaving(true);
    try {
      await depositToGoal(goal.id, depositAmount);
      setAmountStr("");
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const handleAddPreset = (val: number) => {
    setAmountStr(String(depositAmount + val));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-carbon/60" onClick={onClose} aria-hidden />

      <div className="glass-card relative w-full max-w-md overflow-hidden">
        <div className="carbon-slab halftone flex items-center justify-between border-x-0 border-t-0 px-4 py-3">
          <div>
            <h3 className="text-xs font-black uppercase tracking-chrome text-white">Setor ke Tabungan</h3>
            <p className="max-w-[220px] truncate text-[10px] text-palesky/80">Target: {goal.name}</p>
          </div>
          <button
            onClick={onClose}
            aria-label="Tutup"
            className="grid h-7 w-7 place-items-center rounded-[2px] border border-hairline bg-white text-ink shadow-chip hover:bg-palesky"
          >
            <X size={14} />
          </button>
        </div>

        <div className="chrome-inset mx-4 mt-4 space-y-1 !rounded-[2px] p-3 text-xs">
          <div className="flex justify-between">
            <span className="text-muted-ink">Target Total:</span>
            <span className="font-bold tabular-nums text-ink">
              <PrivacyNumber value={goal.targetAmount} />
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-ink">Sudah Terkumpul:</span>
            <span className="font-bold tabular-nums text-indigo">
              <PrivacyNumber value={goal.currentAmount} />
            </span>
          </div>
          <div className="dotted-divider flex justify-between pt-1.5">
            <span className="text-muted-ink">Sisa Dibutuhkan:</span>
            <span className="font-bold tabular-nums text-indigo">
              <PrivacyNumber value={remainingNeeded} />
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-4">
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <Label className="mb-0">Nominal Setoran (Rp)</Label>
              {depositAmount > 0 && (
                <span className="text-xs font-bold tabular-nums text-indigo">
                  +{isP ? "•••••" : formatIDR(depositAmount)}
                </span>
              )}
            </div>
            <Input
              type="text"
              inputMode="numeric"
              placeholder="Contoh: 500.000"
              value={amountStr ? Number(amountStr).toLocaleString("id-ID") : ""}
              onChange={(e) => setAmountStr(e.target.value.replace(/\D/g, ""))}
              className="text-sm font-bold tabular-nums"
              autoFocus
            />
          </div>

          <div>
            <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-chrome text-muted-ink">
              Tambah cepat:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {DEPOSIT_PRESETS.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => handleAddPreset(val)}
                  className="rounded-[2px] border border-hairline bg-white px-2.5 py-1 text-[11px] font-bold tabular-nums text-indigo shadow-chip hover:bg-palesky"
                >
                  +{isP ? "•••••" : formatIDR(val).replace(",00", "")}
                </button>
              ))}
              {remainingNeeded > 0 && (
                <button
                  type="button"
                  onClick={() => setAmountStr(String(remainingNeeded))}
                  className="rounded-[2px] border border-[#b57f1d] bg-amber px-2.5 py-1 text-[11px] font-bold uppercase tracking-chrome text-carbon shadow-chip hover:bg-navgold"
                >
                  Lunasi Target
                </button>
              )}
            </div>
          </div>

          <div className="dotted-divider flex items-center justify-end gap-2 pt-3">
            <Button type="button" variant="ghost" onClick={onClose} disabled={saving}>
              Batal
            </Button>
            <Button variant="submit" type="submit" disabled={saving || depositAmount <= 0}>
              <Check size={14} />
              {saving ? "Menyimpan…" : "Tambah Tabungan"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
