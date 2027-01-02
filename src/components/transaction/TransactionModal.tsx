"use client";

/**
 * Modal form Tambah/Edit transaksi — sheet chrome: kepala carbon,
 * toggle tipe chip, field inset, kategori chip, tombol submit signal.
 */
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import type { Transaction, TransactionType } from "@/types";
import { CATEGORY_MAP, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "@/types";
import { useFinanceStore } from "@/store/useFinanceStore";
import { Button, Input, Label } from "@/components/ui/primitives";
import { cn, nowLocalInput } from "@/lib/utils";

/** Normalisasi nilai tanggal lama ("YYYY-MM-DD") utk input datetime-local. */
function toDatetimeLocal(value: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return `${value}T00:00`;
  if (/^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}/.test(value)) return value.slice(0, 16).replace(" ", "T");
  return nowLocalInput();
}

interface Props {
  open: boolean;
  editing: Transaction | null;
  onClose: () => void;
}

export function TransactionModal({ open, editing, onClose }: Props) {
  const addTransaction = useFinanceStore((s) => s.addTransaction);
  const updateTransaction = useFinanceStore((s) => s.updateTransaction);

  const [type, setType] = useState<TransactionType>("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("makan");
  const [date, setDate] = useState(nowLocalInput());
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    if (editing) {
      setType(editing.type);
      setAmount(String(editing.amount));
      setCategory(editing.category);
      setDate(toDatetimeLocal(editing.date));
      setNote(editing.note);
    } else {
      setType("expense");
      setAmount("");
      setCategory("makan");
      setDate(nowLocalInput());
      setNote("");
    }
  }, [open, editing]);

  if (!open) return null;

  const categories = type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const switchType = (t: TransactionType) => {
    setType(t);
    const valid = t === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    if (!valid.includes(category)) setCategory(valid[0]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = Number(amount.replace(/[^\d]/g, ""));
    if (!value || value <= 0) {
      setError("Nominal harus lebih dari 0.");
      return;
    }
    let finalDate = date ? date.slice(0, 16).replace(" ", "T") : "";
    if (!finalDate || Number.isNaN(new Date(finalDate).getTime())) {
      finalDate = nowLocalInput();
    }
    setSaving(true);
    const payload = { type, amount: value, category, date: finalDate, note: note.trim() };
    if (editing) await updateTransaction(editing.id, payload);
    else await addTransaction(payload);
    setSaving(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6">
      <div className="absolute inset-0 bg-carbon/60" onClick={onClose} aria-hidden />

      <div className="glass-card relative max-h-[92vh] w-full max-w-md overflow-y-auto !rounded-t-[6px] thin-scrollbar sm:!rounded-[6px]">
        {/* Kepala carbon. */}
        <div className="carbon-slab halftone sticky top-0 z-10 !rounded-none flex items-center justify-between border-x-0 border-t-0 px-4 py-3">
          <div>
            <h2 className="text-xs font-black uppercase tracking-chrome text-white">
              {editing ? "Edit Transaksi" : "Tambah Transaksi"}
            </h2>
            <p className="text-[10px] text-palesky/80">
              Data tersimpan otomatis{" "}
              {useFinanceStore.getState().userId ? "ke cloud & lokal" : "secara lokal"}.
            </p>
          </div>
          <button
            onClick={onClose}
            className="grid h-7 w-7 place-items-center rounded-[2px] border border-hairline bg-white text-ink shadow-chip hover:bg-palesky"
            aria-label="Tutup"
          >
            <X size={14} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-4">
          {/* Toggle tipe. */}
          <div className="chrome-inset grid grid-cols-2 gap-1 !rounded-[2px] !p-1">
            {(["expense", "income"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => switchType(t)}
                className={cn(
                  "rounded-[2px] py-2 text-[11px] font-bold uppercase tracking-chrome transition-all",
                  type === t
                    ? t === "income"
                      ? "border border-indigo bg-indigo text-white shadow-chip"
                      : "border border-black bg-carbon text-white shadow-chip"
                    : "text-indigo hover:bg-white/60"
                )}
              >
                {t === "income" ? "Pemasukan" : "Pengeluaran"}
              </button>
            ))}
          </div>

          {/* Nominal. */}
          <div>
            <Label>Nominal (Rupiah)</Label>
            <div className="relative">
              <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-muted-ink">
                Rp
              </span>
              <Input
                inputMode="numeric"
                placeholder="0"
                className="pl-8 font-bold tabular-nums"
                value={amount ? Number(amount.replace(/[^\d]/g, "")).toLocaleString("id-ID") : ""}
                onChange={(e) => setAmount(e.target.value.replace(/[^\d]/g, ""))}
              />
            </div>
          </div>

          {/* Kategori. */}
          <div>
            <Label>Kategori</Label>
            <div className="flex flex-wrap gap-1.5">
              {categories.map((c) => {
                const info = CATEGORY_MAP[c];
                const active = category === c;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCategory(c)}
                    className={cn(
                      "flex items-center gap-1.5 rounded-[2px] border px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-chrome transition-all active:translate-y-px",
                      active
                        ? "border-[#b57f1d] bg-amber text-carbon shadow-chip"
                        : "border-hairline bg-white text-indigo hover:bg-palesky"
                    )}
                  >
                    <info.icon size={13} strokeWidth={2.2} />
                    {info.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tanggal + catatan. */}
          <div className="grid grid-cols-1 gap-4">
            <div>
              <Label>Tanggal &amp; Waktu</Label>
              <Input type="datetime-local" value={date} onChange={(e) => setDate(e.target.value)} required />
            </div>
            <div>
              <Label>Catatan</Label>
              <Input
                placeholder="cth: Makan siang"
                maxLength={80}
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>
          </div>

          {error && <p className="text-[11px] font-bold text-expense">{error}</p>}

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
              Batal
            </Button>
            <Button variant="submit" type="submit" className="flex-1" disabled={saving}>
              {saving ? "Menyimpan…" : editing ? "Simpan Perubahan" : "Tambah Transaksi"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
