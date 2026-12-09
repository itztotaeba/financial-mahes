"use client";

/**
 * Halaman Transaksi: daftar penuh + pencarian + filter tipe/kategori/tanggal.
 */
import { useEffect, useMemo, useState } from "react";
import { Plus, Search, PenLine, CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { openMobileMenu } from "@/lib/menu";
import { Card, Button, Input } from "@/components/ui/primitives";
import { TransactionItem } from "@/components/transaction/TransactionItem";
import { EmptyState } from "@/components/ui/EmptyState";
import { useFinanceStore } from "@/store/useFinanceStore";
import { CATEGORY_MAP } from "@/types";
import { cn, dateOnly } from "@/lib/utils";
import { PrivacyNumber } from "@/components/PrivacyNumber";

type TypeFilter = "all" | "income" | "expense";

// Jumlah transaksi per halaman pada paginasi daftar transaksi.
const PAGE_SIZE_OPTIONS = [30, 50, 100] as const;
const DEFAULT_PAGE_SIZE = 30;

export default function TransaksiPage() {
  const hydrated = useFinanceStore((s) => s.hydrated);
  const transactions = useFinanceStore((s) => s.transactions);
  const deleteTransaction = useFinanceStore((s) => s.deleteTransaction);

  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  // Filter tanggal transaksi (YYYY-MM-DD), kosong = semua tanggal.
  const [dateFilter, setDateFilter] = useState<string>("");
  // State paginasi.
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(DEFAULT_PAGE_SIZE);

  // Daftar kategori yang benar-benar dipakai user (untuk dropdown filter).
  const usedCategories = useMemo(
    () => Array.from(new Set(transactions.map((t) => t.category))),
    [transactions]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    // Urutan: waktu input terakhir -> terlama (sortedByInput dari store).
    return useFinanceStore.getState()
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

  // Ringkasan hasil filter — membantu scanning cepat.
  const filteredTotals = useMemo(() => {
    let income = 0,
      expense = 0;
    for (const t of filtered) t.type === "income" ? (income += t.amount) : (expense += t.amount);
    return { income, expense };
  }, [filtered]);

  // Paginasi: potong daftar hasil filter menjadi per halaman.
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageStart = (safePage - 1) * pageSize;
  const pageEnd = Math.min(pageStart + pageSize, filtered.length);
  const visible = useMemo(
    () => filtered.slice(pageStart, pageEnd),
    [filtered, pageStart, pageEnd]
  );

  // Reset ke halaman 1 setiap kali query/filter berubah agar tidak "nyasar" ke halaman kosong.
  useEffect(() => {
    setPage(1);
  }, [query, typeFilter, categoryFilter, dateFilter, pageSize]);

  // Jika data berkurang (misal transaksi dihapus) dan halaman saat ini melewati batas, klampa ke halaman terakhir.
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const gotoPage = (p: number) => {
    setPage(Math.min(Math.max(1, p), totalPages));
    // Scroll kembali ke atas daftar saat berpindah halaman.
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Nomor halaman yang ditampilkan pada pager (dengan elipsis untuk daftar panjang).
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


  return (
    <>
      <Header title="Transaksi" subtitle="Kelola seluruh catatan keuangan" onMenuClick={openMobileMenu} />

      {!hydrated ? (
        <div className="grid min-h-[50vh] place-items-center text-sm text-muted-ink">
          Memuat data lokal…
        </div>
      ) : (
        <div className="space-y-4 pb-20 lg:pb-4">
          {/* Toolbar: pencarian + filter */}
          <Card className="space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-ink"
                />
                <Input
                  placeholder="Cari catatan atau kategori…"
                  className="pl-10"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              <Button onClick={() => window.openTransactionModal?.()}>
                <Plus size={16} /> Tambah Transaksi
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Filter tipe */}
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
                    "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
                    typeFilter === value
                      ? value === "income"
                        ? "bg-income text-white"
                        : value === "expense"
                          ? "bg-expense text-white"
                          : "bg-primary text-white"
                      : "bg-white/60 text-ink/55 hover:bg-white/90"
                  )}
                >
                  {label}
                </button>
              ))}

              {/* Filter tanggal transaksi */}
              <div className="relative flex items-center">
                <CalendarDays
                  size={14}
                  className="pointer-events-none absolute left-3 text-muted-ink"
                />
                <input
                  type="date"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  aria-label="Filter tanggal transaksi"
                  className={cn(
                    "glass-pill rounded-full bg-white/70 py-1.5 pl-8 pr-8 text-xs font-semibold text-ink/70 outline-none focus:border-primary/50",
                    dateFilter && "border-primary/40 text-ink"
                  )}
                />
                {dateFilter && (
                  <button
                    onClick={() => setDateFilter("")}
                    aria-label="Hapus filter tanggal"
                    className="absolute right-2 grid place-items-center rounded-full p-0.5 text-muted-ink hover:bg-black/5 hover:text-ink"
                  >
                    <X size={12} />
                  </button>
                )}
              </div>

              {/* Filter kategori */}
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="glass-pill ml-auto rounded-full bg-white/70 px-3 py-1.5 text-xs font-semibold text-ink/70 outline-none focus:border-primary/50"
              >
                <option value="all">Semua kategori</option>
                {usedCategories.map((c) => (
                  <option key={c} value={c}>
                    {CATEGORY_MAP[c]?.label ?? c}
                  </option>
                ))}
              </select>
            </div>

            <p className="text-xs text-muted-ink">
              Menampilkan <b className="font-data">{filtered.length}</b> transaksi · Pemasukan{" "}
              <b className="font-data text-income"><PrivacyNumber value={filteredTotals.income} /></b> · Pengeluaran{" "}
              <b className="font-data text-expense"><PrivacyNumber value={filteredTotals.expense} /></b>
            </p>
          </Card>

          {/* Daftar transaksi */}
          <Card>
            {filtered.length === 0 ? (
              transactions.length === 0 ? (
                // User benar-benar baru: sambut dengan onboarding.
                <EmptyState
                  icon={<PenLine size={26} />}
                  title="Halaman masih kosong"
                  description="Mulai tulis ceritamu hari ini. Satu catatan pengeluaran atau pemasukan sudah cukup untuk menghidupkan dashboard-mu."
                  actionLabel="Tambah Transaksi"
                  onAction={() => window.openTransactionModal?.()}
                />
              ) : (
                // Ada data, tapi tidak cocok dengan filter aktif.
                <p className="py-12 text-center text-sm text-muted-ink">
                  Tidak ada transaksi yang cocok dengan filter.
                </p>
              )
            ) : (
              <ul className="divide-y divide-black/5">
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

          {/* Pager: hanya tampil jika hasil filter lebih dari satu halaman */}
          {filtered.length > pageSize && (
            <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
              <p className="text-xs text-muted-ink">
                Menampilkan <b className="font-data">{pageStart + 1}</b>–
                <b className="font-data">{pageEnd}</b> dari{" "}
                <b className="font-data">{filtered.length}</b> transaksi
              </p>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => gotoPage(safePage - 1)}
                  disabled={safePage <= 1}
                  aria-label="Halaman sebelumnya"
                  className="glass-pill grid h-8 w-8 place-items-center rounded-full bg-white/70 text-ink/70 transition-colors hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={15} />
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
                        "glass-pill grid h-8 min-w-8 place-items-center rounded-full px-2 text-xs font-semibold transition-colors",
                        p === safePage
                          ? "bg-primary text-white"
                          : "bg-white/70 text-ink/70 hover:bg-white/90"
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
                  className="glass-pill grid h-8 w-8 place-items-center rounded-full bg-white/70 text-ink/70 transition-colors hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight size={15} />
                </button>

                {/* Pilihan jumlah transaksi per halaman */}
                <select
                  value={pageSize}
                  onChange={(e) => setPageSize(Number(e.target.value))}
                  aria-label="Jumlah transaksi per halaman"
                  className="glass-pill ml-2 rounded-full bg-white/70 px-2 py-1.5 text-xs font-semibold text-ink/70 outline-none focus:border-primary/50"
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
