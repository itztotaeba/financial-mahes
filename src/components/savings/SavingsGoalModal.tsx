"use client";

/**
 * Modal Buat/Ubah Target Tabungan — dialog chrome dengan palet aksen
 * console chrome. Logika simpan tidak berubah.
 */
import { useState, useEffect } from "react";
import { X, Check, Calendar } from "lucide-react";
import { Button, Input, Label } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";
import { PrivacyNumber } from "@/components/PrivacyNumber";
import { useFinanceStore } from "@/store/useFinanceStore";
import type { SavingsGoal } from "@/types";

interface SavingsGoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  goalToEdit?: SavingsGoal | null;
}

const COLOR_OPTIONS = [
  "#3d4f97", // chrome indigo
  "#e48600", // nav gold
  "#ecab37", // amber
  "#206479", // systems teal
  "#a7282b", // games red
  "#60619c", // muted indigo
  "#e60012", // brand red
];

export function SavingsGoalModal({ isOpen, onClose, goalToEdit }: SavingsGoalModalProps) {
  const [name, setName] = useState("");
  const [targetAmountStr, setTargetAmountStr] = useState("");
  const [currentAmountStr, setCurrentAmountStr] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [color, setColor] = useState(COLOR_OPTIONS[0]);
  const [saving, setSaving] = useState(false);

  const addSavingsGoal = useFinanceStore((s) => s.addSavingsGoal);
  const updateSavingsGoal = useFinanceStore((s) => s.updateSavingsGoal);

  useEffect(() => {
    if (isOpen) {
      if (goalToEdit) {
        setName(goalToEdit.name);
        setTargetAmountStr(String(goalToEdit.targetAmount));
        setCurrentAmountStr(String(goalToEdit.currentAmount));
        setTargetDate(goalToEdit.targetDate || "");
        setColor(goalToEdit.color || COLOR_OPTIONS[0]);
      } else {
        setName("");
        setTargetAmountStr("");
        setCurrentAmountStr("");
        setTargetDate("");
        setColor(COLOR_OPTIONS[0]);
      }
    }
  }, [isOpen, goalToEdit]);

  if (!isOpen) return null;

  const targetAmount = Math.max(0, parseInt(targetAmountStr.replace(/\D/g, ""), 10) || 0);
  const currentAmount = Math.max(0, parseInt(currentAmountStr.replace(/\D/g, ""), 10) || 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || targetAmount <= 0) return;

    setSaving(true);
    try {
      if (goalToEdit) {
        await updateSavingsGoal(goalToEdit.id, {
          name: name.trim(),
          targetAmount,
          currentAmount,
          targetDate: targetDate || undefined,
          color,
        });
      } else {
        await addSavingsGoal({
          name: name.trim(),
          targetAmount,
          currentAmount,
          targetDate: targetDate || undefined,
          color,
        });
      }
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-carbon/60" onClick={onClose} aria-hidden />

      <div className="glass-card relative w-full max-w-lg overflow-hidden">
        <div className="carbon-slab halftone flex items-center justify-between border-x-0 border-t-0 px-4 py-3">
          <div>
            <h3 className="text-xs font-black uppercase tracking-chrome text-white">
              {goalToEdit ? "Ubah Target Tabungan" : "Buat Target Tabungan Baru"}
            </h3>
            <p className="text-[10px] text-palesky/80">
              Tentukan impian finansial dan pantau perkiraan pencapaiannya.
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
            <Label>Nama Tujuan / Impian</Label>
            <Input
              type="text"
              placeholder="Contoh: Dana Darurat, Liburan Jepang, DP Rumah"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <div className="mb-1 flex items-center justify-between">
                <Label className="mb-0">Jumlah Target (Rp)</Label>
                {targetAmount > 0 && (
                  <span className="text-[11px] font-bold tabular-nums text-indigo">
                    <PrivacyNumber value={targetAmount} />
                  </span>
                )}
              </div>
              <Input
                type="text"
                inputMode="numeric"
                placeholder="Contoh: 10.000.000"
                value={targetAmountStr ? Number(targetAmountStr).toLocaleString("id-ID") : ""}
                onChange={(e) => setTargetAmountStr(e.target.value.replace(/\D/g, ""))}
                required
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <Label className="mb-0">Sudah Terkumpul (Rp)</Label>
                {currentAmount > 0 && (
                  <span className="text-[11px] font-bold tabular-nums text-indigo">
                    <PrivacyNumber value={currentAmount} />
                  </span>
                )}
              </div>
              <Input
                type="text"
                inputMode="numeric"
                placeholder="Contoh: 2.500.000"
                value={currentAmountStr ? Number(currentAmountStr).toLocaleString("id-ID") : ""}
                onChange={(e) => setCurrentAmountStr(e.target.value.replace(/\D/g, ""))}
              />
            </div>
          </div>

          <div>
            <Label>Tanggal Target Pencapaian (Opsional)</Label>
            <div className="relative">
              <Input
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="pr-9"
              />
              <Calendar
                size={14}
                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-ink"
              />
            </div>
            <p className="mt-1 text-[11px] text-muted-ink">
              Membantu menghitung estimasi tabungan bulanan yang dibutuhkan.
            </p>
          </div>

          <div>
            <Label>Warna Aksen</Label>
            <div className="flex items-center gap-2">
              {COLOR_OPTIONS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  aria-label={`Warna ${c}`}
                  className={cn(
                    "h-7 w-7 rounded-[2px] border border-black/30 transition-transform",
                    color === c ? "scale-110 ring-2 ring-carbon ring-offset-1" : "hover:scale-105"
                  )}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          {targetAmount > 0 && (
            <div className="chrome-inset space-y-1 !rounded-[2px] p-3 text-xs text-ink">
              <div className="flex justify-between">
                <span className="text-muted-ink">Sisa yang dibutuhkan:</span>
                <span className="font-bold tabular-nums text-indigo">
                  <PrivacyNumber value={Math.max(0, targetAmount - currentAmount)} />
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-ink">Persentase kemajuan:</span>
                <span className="font-bold tabular-nums">
                  {Math.min(100, (currentAmount / targetAmount) * 100).toFixed(1)}%
                </span>
              </div>
            </div>
          )}

          <div className="dotted-divider flex items-center justify-end gap-2 pt-3">
            <Button type="button" variant="ghost" onClick={onClose} disabled={saving}>
              Batal
            </Button>
            <Button
              variant="submit"
              type="submit"
              disabled={saving || !name.trim() || targetAmount <= 0}
            >
              <Check size={14} />
              {saving ? "Menyimpan…" : goalToEdit ? "Perbarui Target" : "Buat Target"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
