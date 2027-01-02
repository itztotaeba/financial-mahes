"use client";

/**
 * Halaman Transaksi: daftar penuh + pencarian + filter tipe/kategori/tanggal
 * + paginasi, dalam pelat console chrome. Mendukung ?q= dari pencarian navbar.
 */
import { useEffect, useMemo, useState } from "react";
import { Plus, Search, PenLine, CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Card, Button, Input } from "@/components/ui/primitives";
import { TransactionItem } from "@/components/transaction/TransactionItem";
import { EmptyState } from "@/components/ui/EmptyState";
import { useFinanceStore } from "@/store/useFinanceStore";
import { CATEGORY_MAP } from "@/types";
import { cn, dateOnly } from "@/lib/utils";
import { PrivacyNumber } from "@/components/PrivacyNumber";

type TypeFilter = "all" | "income" | "expense";

const PAGE_SIZE_OPTIONS = [30, 50, 100] as const;
const DEFAULT_PAGE_SIZE = 30;

export default function TransaksiPage() {
  const hydrated = useFinanceStore((s) => s.hydrated);
  const transactions = useFinanceStore((s) => s.transactions);
  const deleteTransaction = useFinanceStore((s) => s.deleteTransaction);

  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [dateFilter, setDateFilter] = useState<string>("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(DEFAULT_PAGE_SIZE);

  // Tangkap ?q= dari form pencarian navbar (tanpa useSearchParams agar
  // tidak menuntut Suspense boundary pada prerender Next 14).
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q");
    if (q) setQuery(q);
  }, []);

  const usedCategories = useMemo(
    () => Array.from(new Set(transactions.map((t) => t.category))),
    [transactions]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return useFinanceStore
      .getState()
      .sortedByInput(transactions)
      .filter((t) => {
        if (typeFilter !== "all" && t.type !== typeFilter) return false;
        if (categoryFilter !== "all" && t.category !== categoryFilter) return false;
        if (dateFilter && dateOnly(t.date) !== dateFilter) return false;
        if (q) {
          const cat = CATEGORY_MAP[t.category]?.label ?? "";
          if (!`${t.note} ${cat}`.toLowerCase().includes(q)) return false;
        }
        return true;
      });
  }, [transactions, query, typeFilter, categoryFilter, dateFilter]);

  const filteredTotals = useMemo(() => {
    let income = 0,
      expense = 0;
    for (const t of filtered) t.type === "income" ? (income += t.amount) : (expense += t.amount);
    return { income, expense };
  }, [filtered]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageStart = (safePage - 1) * pageSize;
  const pageEnd = Math.min(pageStart + pageSize, filtered.length);
  const visible = useMemo(
    () => filtered.slice(pageStart, pageEnd),
    [filtered, pageStart, pageEnd]
  );

  useEffect(() => {
    setPage(1);
  }, [query, typeFilter, categoryFilter, dateFilter, pageSize]);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const gotoPage = (p: number) => {
    setPage(Math.min(Math.max(1, p), totalPages));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const pageNumbers = useMemo(() => {
    const pages: (number | "...")[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
      return pages;
    }
    pages.push(1);
    if (safePage > 3) pages.push("...");
    for (let i = Math.max(2, safePage - 1); i <= Math.min(totalPages - 1, safePage + 1); i++) {
      pages.push(i);
    }
    if (safePage < totalPages - 2) pages.push("...");
    pages.push(totalPages);
    return pages;
  }, [safePage, totalPages]);

  const chipBase =
    "rounded-[2px] border px-3 py-1.5 text-[11px] font-bold uppercase tracking-chrome shadow-chip transition-all active:translate-y-px";

  return (
    <>
      <Header title="Transaksi" subtitle="Kelola seluruh catatan keuangan" />

      {!hydrated ? (
        <div className="grid min-h-[50vh] place-items-center text-xs font-bold uppercase tracking-chrome text-indigo">
          Memuat data lokal…
        </div>
      ) : (
        <div className="space-y-4">
          {/* Toolbar: pencarian + filter. */}
          <Card className="space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search
                  size={14}
                  className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-ink"
                />
                <Input
                  placeholder="Cari catatan atau kategori…"
                  className="pl-8"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              <Button variant="submit" onClick={() => window.openTransactionModal?.()}>
                <Plus size={14} /> Tambah Transaksi
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  ["all", "Semua"],
                  ["income", "Pemasukan"],
                  ["expense", "Pengeluaran"],
                ] as [TypeFilter, string][]
              ).map(([value, label]) => (
                <button
                  key={value}
                  onClick={() => setTypeFilter(value)}
                  className={cn(
                    chipBase,
                    typeFilter === value
                      ? "border-[#b57f1d] bg-amber text-carbon"
                      : "border-hairline bg-white text-indigo hover:bg-palesky"
                  )}
                >
                  {label}
                </button>
              ))}

              <div className="relative flex items-center">
                <CalendarDays
                  size={13}
                  className="pointer-events-none absolute left-2.5 text-muted-ink"
                />
                <input
                  type="date"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  aria-label="Filter tanggal transaksi"
                  className={cn(
                    "chrome-chip py-1.5 pl-8 pr-7 text-[11px] font-bold text-ink outline-none focus:border-indigo",
                    dateFilter && "!border-indigo"
                  )}
                />
                {dateFilter && (
                  <button
                    onClick={() => setDateFilter("")}
                    aria-label="Hapus filter tanggal"
                    className="absolute right-1.5 grid place-items-center rounded-[2px] p-0.5 text-muted-ink hover:bg-platinum hover:text-ink"
                  >
                    <X size={12} />
                  </button>
                )}
              </div>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                aria-label="Filter kategori"
                className="chrome-chip ml-auto cursor-pointer px-2 py-1.5 text-[11px] font-bold uppercase tracking-chrome text-ink outline-none focus:border-indigo"
              >
                <option value="all">Semua kategori</option>
                {usedCategories.map((c) => (
                  <option key={c} value={c}>
                    {CATEGORY_MAP[c]?.label ?? c}
                  </option>
                ))}
              </select>
            </div>

            <p className="text-[11px] text-muted-ink">
              Menampilkan <b className="tabular-nums text-ink">{filtered.length}</b> transaksi ·
              Pemasukan{" "}
              <b className="text-indigo">
                <PrivacyNumber value={filteredTotals.income} />
              </b>{" "}
              · Pengeluaran{" "}
              <b className="text-ink">
                <PrivacyNumber value={filteredTotals.expense} />
              </b>
            </p>
          </Card>

          {/* Daftar transaksi. */}
          <Card className="!p-2">
            {filtered.length === 0 ? (
              transactions.length === 0 ? (
                <EmptyState
                  icon={<PenLine size={24} />}
                  title="Halaman masih kosong"
                  description="Mulai tulis ceritamu hari ini. Satu catatan pengeluaran atau pemasukan sudah cukup untuk menghidupkan dashboard-mu."
                  actionLabel="Tambah Transaksi"
                  onAction={() => window.openTransactionModal?.()}
                />
              ) : (
                <p className="py-12 text-center text-xs text-muted-ink">
                  Tidak ada transaksi yang cocok dengan filter.
                </p>
              )
            ) : (
              <ul className="divide-y divide-hairline/30">
                {visible.map((tx) => (
                  <li key={tx.id}>
                    <TransactionItem
                      tx={tx}
                      onEdit={(t) => window.openTransactionModal?.(t)}
                      onDelete={(id) => {
                        if (confirm("Hapus transaksi ini?")) deleteTransaction(id);
                      }}
                    />
                  </li>
                ))}
              </ul>
            )}
          </Card>

          {/* Pager. */}
          {filtered.length > pageSize && (
            <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
              <p className="text-[11px] text-muted-ink">
                Menampilkan <b className="tabular-nums text-ink">{pageStart + 1}</b>–
                <b className="tabular-nums text-ink">{pageEnd}</b> dari{" "}
                <b className="tabular-nums text-ink">{filtered.length}</b> transaksi
              </p>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => gotoPage(safePage - 1)}
                  disabled={safePage <= 1}
                  aria-label="Halaman sebelumnya"
                  className="chrome-chip grid h-7 w-7 place-items-center text-indigo hover:bg-palesky disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={14} />
                </button>

                {pageNumbers.map((p, i) =>
                  p === "..." ? (
                    <span key={`gap-${i}`} className="px-1 text-xs text-muted-ink">
                      …
                    </span>
                  ) : (
                    <button
                      key={p}
                      onClick={() => gotoPage(p)}
                      aria-current={p === safePage ? "page" : undefined}
                      className={cn(
                        "grid h-7 min-w-7 place-items-center rounded-[2px] border px-2 text-[11px] font-bold tabular-nums shadow-chip transition-colors",
                        p === safePage
                          ? "border-black bg-carbon text-white"
                          : "border-hairline bg-white text-indigo hover:bg-palesky"
                      )}
                    >
                      {p}
                    </button>
                  )
                )}

                <button
                  onClick={() => gotoPage(safePage + 1)}
                  disabled={safePage >= totalPages}
                  aria-label="Halaman berikutnya"
                  className="chrome-chip grid h-7 w-7 place-items-center text-indigo hover:bg-palesky disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight size={14} />
                </button>

                <select
                  value={pageSize}
                  onChange={(e) => setPageSize(Number(e.target.value))}
                  aria-label="Jumlah transaksi per halaman"
                  className="chrome-chip ml-2 cursor-pointer px-2 py-1.5 text-[11px] font-bold text-ink outline-none focus:border-indigo"
                >
                  {PAGE_SIZE_OPTIONS.map((n) => (
                    <option key={n} value={n}>
                      {n}/hal
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
