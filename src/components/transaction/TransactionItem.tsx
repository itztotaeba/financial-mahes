"use client";

/**
 * Baris transaksi chrome — dipakai di halaman Transaksi.
 * Ikon kategori pada chip pale-sky, nominal indigo (masuk) / carbon (keluar),
 * aksi edit/hapus muncul saat hover di desktop, selalu tampil di mobile.
 */
import { Pencil, Trash2 } from "lucide-react";
import type { Transaction } from "@/types";
import { CATEGORY_MAP } from "@/types";
import { cn, formatDateTime } from "@/lib/utils";
import { PrivacyNumber } from "@/components/PrivacyNumber";

export function TransactionItem({
  tx,
  onEdit,
  onDelete,
}: {
  tx: Transaction;
  onEdit?: (tx: Transaction) => void;
  onDelete?: (id: string) => void;
}) {
  const cat = CATEGORY_MAP[tx.category] ?? CATEGORY_MAP.lainnya;
  const isIncome = tx.type === "income";

  return (
    <div className="group flex items-center gap-3 px-2 py-2.5 transition-colors hover:bg-palesky/30">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[2px] border border-indigo/40 bg-palesky text-indigo">
        <cat.icon size={16} strokeWidth={2.2} />
      </span>

      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-bold text-ink">{tx.note || cat.label}</p>
        <p className="mt-0.5 truncate text-[10px] text-muted-ink">
          {cat.label} · <span className="tabular-nums">{formatDateTime(tx.date)}</span>
        </p>
      </div>

      <p
        className={cn(
          "shrink-0 text-xs font-bold tabular-nums",
          isIncome ? "text-indigo" : "text-ink"
        )}
      >
        <span aria-hidden>{isIncome ? "+" : "−"}</span>
        <PrivacyNumber value={tx.amount} />
      </p>

      {(onEdit || onDelete) && (
        <div className="flex shrink-0 gap-1 opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100">
          {onEdit && (
            <button
              onClick={() => onEdit(tx)}
              className="grid h-8 w-8 place-items-center rounded-[2px] border border-hairline bg-white text-indigo shadow-chip transition-colors hover:bg-palesky active:translate-y-px"
              aria-label="Edit transaksi"
            >
              <Pencil size={13} />
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(tx.id)}
              className="grid h-8 w-8 place-items-center rounded-[2px] border border-hairline bg-white text-expense shadow-chip transition-colors hover:bg-brandred hover:text-white active:translate-y-px"
              aria-label="Hapus transaksi"
            >
              <Trash2 size={13} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
