"use client";

/**
 * Pelat-pelat dashboard "console chrome" sesuai referensi
 * fintrack-dashboard-console-chrome: Total Saldo, tile statistik,
 * grafik arus kas 6 bulan, batas pengeluaran, dan aktivitas terbaru.
 * Modul Dompet & Kartu pada referensi sengaja tidak diimplementasikan
 * (tidak ada model datanya di aplikasi).
 */
import { useMemo, useState } from "react";
import Link from "next/link";
import { cn, formatIDR, formatIDRCompact, parseDate } from "@/lib/utils";
import { PrivacyNumber } from "@/components/PrivacyNumber";
import { usePrivacy } from "@/contexts/PrivacyContext";
import { Badge } from "@/components/ui/primitives";
import { useCategoryBudgets, type MonthPoint } from "@/lib/selectors";
import { CATEGORY_MAP, type Transaction } from "@/types";
import { sortKeyOf } from "@/store/useFinanceStore";

/* ── Total Saldo ─────────────────────────────────────────────────── */

export function SaldoPlate({
  balance,
  growthPct,
  txCount,
}: {
  balance: number;
  /** Pertumbuhan saldo vs bulan lalu (%); null bila tidak terdefinisi. */
  growthPct: number | null;
  txCount: number;
}) {
  const { isPrivacyMode } = usePrivacy();
  const up = (growthPct ?? 0) >= 0;

  return (
    <section className="glass-card flex flex-col overflow-hidden">
      <div className="chrome-label-bar">
        <span>≡ Total Saldo</span>
        <span className="text-indigo">IDR</span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="font-heading text-[26px] font-black leading-none text-ink sm:text-[30px]">
          <PrivacyNumber value={balance} />
        </p>
        <p className="mt-2 flex items-center gap-2 text-[11px]">
          {growthPct === null ? (
            <span className="font-bold text-muted-ink">—</span>
          ) : (
            <span className={cn("font-bold tabular-nums", up ? "text-navgold" : "text-expense")}>
              {up ? "▲" : "▼"} {isPrivacyMode ? "•••" : `${up ? "+" : ""}${growthPct.toFixed(1)}%`}
            </span>
          )}
          <span className="text-muted-ink">dari bulan lalu</span>
        </p>
        <div className="dotted-divider mt-auto" />
        <p className="mt-3 text-[10px] uppercase tracking-chrome text-muted-ink">
          {txCount} transaksi tercatat · akumulasi seluruh periode
        </p>
      </div>
    </section>
  );
}

/* ── Tile statistik 2×2 ──────────────────────────────────────────── */

type TileTone = "carbon" | "platinum" | "periwinkle" | "white";

function StatTile({
  label,
  icon,
  value,
  delta,
  deltaText,
  sub,
  tone,
}: {
  label: string;
  icon: string;
  value: string;
  /** Delta persen vs bulan lalu; null → tidak ditampilkan. */
  delta?: number | null;
  /** Teks delta alternatif (mis. "+6 transaksi"). */
  deltaText?: string;
  sub: string;
  tone: TileTone;
}) {
  const { isPrivacyMode } = usePrivacy();
  const up = (delta ?? 0) >= 0;

  const tones: Record<TileTone, { box: string; label: string; chip: string; delta: string }> = {
    carbon: {
      box: "carbon-slab halftone text-white",
      label: "text-palesky",
      chip: "bg-amber text-carbon border-[#b57f1d]",
      delta: "text-amber",
    },
    platinum: {
      box: "border-hairline bg-platinum text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_2px_0_rgba(90,95,140,0.5)]",
      label: "text-indigo",
      chip: "bg-carbon text-white border-black",
      delta: up ? "text-navgold" : "text-expense",
    },
    periwinkle: {
      box: "border-indigo bg-periwinkle text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_2px_0_rgba(61,79,151,0.55)]",
      label: "text-ink",
      chip: "bg-white text-indigo border-indigo",
      delta: "text-indigo",
    },
    white: {
      box: "border-indigo bg-white text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.65),0_2px_0_rgba(61,79,151,0.55)]",
      label: "text-indigo",
      chip: "bg-palesky text-indigo border-indigo",
      delta: "text-indigo",
    },
  };
  const t = tones[tone];

  return (
    <div className={cn("flex flex-col rounded-[4px] border p-3", t.box)}>
      <div className="flex items-start justify-between gap-2">
        <p className={cn("text-[11px] font-bold uppercase tracking-chrome", t.label)}>{label}</p>
        <span
          className={cn(
            "grid h-5 w-5 shrink-0 place-items-center rounded-[2px] border text-[11px] leading-none",
            t.chip
          )}
          aria-hidden
        >
          {icon}
        </span>
      </div>
      <p className="mt-3 font-heading text-xl font-black leading-none">{value}</p>
      <p className={cn("mt-2 text-[11px] font-bold tabular-nums", t.delta)}>
        {deltaText ??
          (delta === null || delta === undefined
            ? "—"
            : `${up ? "▲" : "▼"} ${isPrivacyMode ? "•••" : `${up ? "+" : ""}${delta.toFixed(1)}%`}`)}
      </p>
      <p className={cn("mt-0.5 text-[10px]", tone === "carbon" ? "text-palesky/70" : "text-muted-ink")}>
        {sub}
      </p>
    </div>
  );
}

export function StatTiles({
  income,
  expense,
  net,
  count,
  incomePct,
  expensePct,
  netPct,
  countDelta,
}: {
  income: number;
  expense: number;
  net: number;
  count: number;
  incomePct: number;
  expensePct: number;
  netPct: number;
  countDelta: number;
}) {
  const { isPrivacyMode } = usePrivacy();
  const money = (v: number, signed = false) =>
    isPrivacyMode
      ? "Rp •••••"
      : `${signed && v >= 0 ? "+" : ""}${formatIDRCompact(v)}`;

  return (
    <div className="grid grid-cols-2 gap-3">
      <StatTile
        label="Pemasukan"
        icon="↗"
        value={money(income)}
        delta={incomePct}
        sub="vs bulan lalu"
        tone="carbon"
      />
      <StatTile
        label="Pengeluaran"
        icon="↘"
        value={money(expense)}
        delta={expensePct}
        sub="vs bulan lalu"
        tone="platinum"
      />
      <StatTile
        label="Arus Kas Bersih"
        icon="≈"
        value={money(net, true)}
        delta={netPct}
        sub="vs bulan lalu"
        tone="periwinkle"
      />
      <StatTile
        label="Transaksi"
        icon="≡"
        value={String(count)}
        deltaText={`${countDelta >= 0 ? "+" : ""}${countDelta} transaksi`}
        sub="bulan ini"
        tone="white"
      />
    </div>
  );
}

/* ── Grafik arus kas 6 bulan (CSS bars, sesuai referensi) ────────── */

export function CashflowSixMonths({
  data,
  currentKey,
}: {
  data: MonthPoint[];
  currentKey: string;
}) {
  const { isPrivacyMode } = usePrivacy();
  const maxVal = Math.max(1, ...data.map((d) => Math.max(d.income, d.expense)));
  // Sumbu Y dalam juta, kelipatan 4 (0/4/8/12/16 pada referensi).
  const niceMaxJt = Math.max(4, Math.ceil(maxVal / 1_000_000 / 4) * 4);
  const ticks = [4, 3, 2, 1, 0].map((i) => (niceMaxJt / 4) * i);
  const current = data.find((d) => d.key === currentKey);
  const monthName = current
    ? new Date(`${current.key}-01T00:00:00`).toLocaleDateString("id-ID", { month: "long" })
    : "";
  const net = current?.net ?? 0;

  return (
    <section className="glass-card flex h-full flex-col overflow-hidden">
      <div className="chrome-label-bar">
        <span>≡ Arus Kas</span>
        <span className="flex items-center gap-3">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-indigo" aria-hidden /> Pemasukan
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-carbon" aria-hidden /> Pengeluaran
          </span>
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-[10px] font-bold uppercase tracking-chrome text-indigo">
          6 bulan terakhir · dalam juta rupiah
        </p>

        <div className="relative mt-3 h-52">
          {/* Garis grid putus-putus + label sumbu Y (posisi menurut nilai). */}
          {ticks.map((v) => (
            <div
              key={v}
              className={cn(
                "absolute left-8 right-0 flex items-center",
                v === 0 ? "border-t border-indigo" : "border-t border-dashed border-hairline/50"
              )}
              style={{ bottom: `${(v / niceMaxJt) * 100}%` }}
            >
              <span className="absolute -left-8 -translate-y-1/2 text-[10px] tabular-nums text-muted-ink">
                {isPrivacyMode ? "••" : v}
              </span>
            </div>
          ))}

          {/* Batang per bulan; bulan berjalan disorot pale-ice. */}
          <div className="absolute inset-0 left-8 flex items-end justify-around gap-1">
            {data.map((d) => (
              <div
                key={d.key}
                className={cn(
                  "flex h-full flex-1 items-end justify-center gap-1",
                  d.key === currentKey && "bg-ice/70"
                )}
              >
                <div
                  className="w-3.5 bg-indigo sm:w-4"
                  style={{ height: `${Math.max(d.income > 0 ? 2 : 0, (d.income / (niceMaxJt * 1_000_000)) * 100)}%` }}
                  title={`Pemasukan ${formatIDR(d.income)}`}
                />
                <div
                  className="w-3.5 bg-carbon sm:w-4"
                  style={{ height: `${Math.max(d.expense > 0 ? 2 : 0, (d.expense / (niceMaxJt * 1_000_000)) * 100)}%` }}
                  title={`Pengeluaran ${formatIDR(d.expense)}`}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="ml-8 mt-1.5 flex justify-around gap-1">
          {data.map((d) => (
            <span
              key={d.key}
              className={cn(
                "flex-1 text-center text-[10px] font-bold uppercase tracking-chrome",
                d.key === currentKey ? "text-ink" : "text-muted-ink"
              )}
            >
              {d.label}
            </span>
          ))}
        </div>

        <div className="dotted-divider mt-3" />
        <div className="mt-2 flex flex-wrap items-end justify-between gap-2">
          <p className="text-[11px] font-bold uppercase tracking-chrome text-indigo">
            Arus kas bersih bulan ini ({monthName})
          </p>
          <p className="font-heading text-lg font-black leading-none text-ink">
            <PrivacyNumber value={`${net >= 0 ? "+" : "−"}${formatIDR(Math.abs(net))}`} />
          </p>
        </div>
      </div>
    </section>
  );
}

/* ── Batas pengeluaran bulanan ───────────────────────────────────── */

export function BudgetLimitPlate({ month }: { month?: string }) {
  const { totalBudget, totalSpent, overallPercentage, overallStatus } = useCategoryBudgets(month);
  const pct = Math.min(overallPercentage, 100);
  const fill =
    overallStatus === "danger" ? "bg-brandred" : overallStatus === "warning" ? "bg-navgold" : "bg-amber";

  return (
    <section className="glass-card self-start overflow-hidden">
      <div className="chrome-label-bar">
        <span>≡ Batas Pengeluaran Bulanan</span>
        {totalBudget > 0 && (
          <span className="rounded-[2px] border border-[#b57f1d] bg-amber px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-carbon">
            {overallPercentage.toFixed(0)}%
          </span>
        )}
      </div>
      <div className="p-4">
        {totalBudget === 0 ? (
          <p className="text-xs text-muted-ink">
            Belum ada anggaran bulanan.{" "}
            <Link href="/anggaran" className="font-bold uppercase tracking-chrome text-indigo hover:text-carbon">
              Atur anggaran ▸
            </Link>
          </p>
        ) : (
          <>
            <div className="chrome-inset h-3.5 overflow-hidden !rounded-[2px] !p-0">
              <div
                className={cn("h-full shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] transition-all duration-500", fill)}
                style={{ width: `${pct}%` }}
              />
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="text-ink">
                <PrivacyNumber value={totalSpent} /> terpakai
              </span>
              <span className="text-muted-ink">
                dari <PrivacyNumber value={totalBudget} />
              </span>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

/* ── Aktivitas terbaru (tabel chrome) ────────────────────────────── */

function shortDateTime(iso: string): string {
  const d = parseDate(iso);
  if (!d) return "-";
  const pad = (n: number) => String(n).padStart(2, "0");
  const date = d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
  return `${date} · ${pad(d.getHours())}.${pad(d.getMinutes())}`;
}

export function ActivityPlate({
  transactions,
  onEdit,
}: {
  transactions: Transaction[];
  onEdit: (tx: Transaction) => void;
}) {
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "income" | "expense">("all");
  const [filterOpen, setFilterOpen] = useState(false);

  // Nomor urut tampilan (INV-000001 …) mengikuti urutan kronologis transaksi.
  const seqById = useMemo(() => {
    const asc = [...transactions].sort((a, b) => sortKeyOf(a) - sortKeyOf(b));
    const map: Record<string, number> = {};
    asc.forEach((t, i) => {
      map[t.id] = i + 1;
    });
    return map;
  }, [transactions]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...transactions]
      .sort((a, b) => sortKeyOf(b) - sortKeyOf(a))
      .filter((t) => {
        if (typeFilter !== "all" && t.type !== typeFilter) return false;
        if (q) {
          const label = CATEGORY_MAP[t.category]?.label ?? "";
          if (!`${t.note} ${label}`.toLowerCase().includes(q)) return false;
        }
        return true;
      })
      .slice(0, 7);
  }, [transactions, query, typeFilter]);

  return (
    <section className="glass-card overflow-hidden">
      <div className="chrome-label-bar">
        <span>≡ Aktivitas Terbaru</span>
        <span className="flex items-center gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari aktivitas…"
            aria-label="Cari aktivitas"
            className="h-5 w-28 rounded-[2px] border border-hairline bg-white px-1.5 text-[10px] font-normal normal-case tracking-normal text-ink shadow-inset-field outline-none placeholder:text-muted-ink/70 focus:border-indigo sm:w-36"
          />
          <span className="relative">
            <button
              onClick={() => setFilterOpen((v) => !v)}
              className="flex h-5 items-center gap-1 rounded-[2px] border border-[#b57f1d] bg-amber px-2 text-[10px] font-bold uppercase tracking-chrome text-carbon shadow-chip hover:bg-navgold"
            >
              Filter ▾
            </button>
            {filterOpen && (
              <span className="glass-card absolute right-0 top-6 z-10 block w-32 !p-1">
                {(
                  [
                    ["all", "Semua"],
                    ["income", "Pemasukan"],
                    ["expense", "Pengeluaran"],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    key={value}
                    onClick={() => {
                      setTypeFilter(value);
                      setFilterOpen(false);
                    }}
                    className={cn(
                      "block w-full px-2 py-1 text-left text-[10px] font-bold uppercase tracking-chrome",
                      typeFilter === value ? "bg-palesky text-ink" : "text-indigo hover:bg-platinum"
                    )}
                  >
                    {label}
                  </button>
                ))}
              </span>
            )}
          </span>
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-left">
          <thead>
            <tr className="bg-palesky text-[10px] uppercase tracking-chrome text-indigo">
              <th className="px-3 py-1.5 font-bold">ID</th>
              <th className="px-2 py-1.5 font-bold">Aktivitas</th>
              <th className="px-2 py-1.5 font-bold">Nominal</th>
              <th className="px-2 py-1.5 font-bold">Status</th>
              <th className="px-2 py-1.5 font-bold">Tanggal</th>
              <th className="px-2 py-1.5" aria-label="Aksi" />
            </tr>
          </thead>
          <tbody>
            {rows.map((tx, i) => {
              const cat = CATEGORY_MAP[tx.category] ?? CATEGORY_MAP.lainnya;
              const isIncome = tx.type === "income";
              const Icon = cat.icon;
              return (
                <tr
                  key={tx.id}
                  className={cn("border-t border-hairline/30", i % 2 === 0 ? "bg-platinum/70" : "bg-white")}
                >
                  <td className="px-3 py-2 text-[11px] font-bold tabular-nums text-indigo">
                    INV-{String(seqById[tx.id] ?? 0).padStart(6, "0")}
                  </td>
                  <td className="px-2 py-2">
                    <span className="flex items-center gap-2">
                      <span className="grid h-5 w-5 shrink-0 place-items-center rounded-[2px] border border-indigo/40 bg-palesky text-indigo">
                        <Icon size={11} strokeWidth={2.2} />
                      </span>
                      <span className="truncate text-xs text-ink">{tx.note || cat.label}</span>
                    </span>
                  </td>
                  <td
                    className={cn(
                      "px-2 py-2 text-xs font-bold tabular-nums",
                      isIncome ? "text-indigo" : "text-ink"
                    )}
                  >
                    {isIncome ? "+" : "−"}
                    <PrivacyNumber value={tx.amount} />
                  </td>
                  <td className="px-2 py-2">
                    <Badge className="border border-[#b57f1d] bg-amber text-carbon">Selesai</Badge>
                  </td>
                  <td className="whitespace-nowrap px-2 py-2 text-[10px] tabular-nums text-muted-ink">
                    {shortDateTime(tx.date)}
                  </td>
                  <td className="px-2 py-2">
                    <button
                      onClick={() => onEdit(tx)}
                      aria-label="Edit transaksi"
                      className="grid h-5 w-5 place-items-center rounded-[2px] border border-[#c56a0e] bg-signal text-[10px] text-white shadow-chip hover:brightness-105"
                    >
                      ▸
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {rows.length === 0 && (
          <p className="px-4 py-8 text-center text-xs text-muted-ink">
            {transactions.length === 0
              ? "Belum ada aktivitas tercatat — mulai catat transaksi pertamamu."
              : "Tidak ada aktivitas yang cocok dengan filter."}
          </p>
        )}
      </div>

      <div className="dotted-divider mx-4" />
      <div className="flex items-center gap-2 px-4 py-3">
        <Link
          href="/transaksi"
          className="text-[11px] font-bold uppercase tracking-chrome text-indigo hover:text-carbon"
        >
          Lihat Semua Transaksi
        </Link>
        <Link
          href="/transaksi"
          aria-label="Lihat semua transaksi"
          className="grid h-5 w-5 place-items-center rounded-[2px] border border-[#c56a0e] bg-signal text-[10px] text-white shadow-chip hover:brightness-105"
        >
          ▸
        </Link>
      </div>
    </section>
  );
}
