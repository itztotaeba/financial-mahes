"use client";

/**
 * Ekspor Laporan Excel (.xlsx) — pelat chrome: chip periode, ringkasan
 * inset platinum, tombol unduh signal orange. Logika ekspor tidak berubah.
 */
import { useState, useMemo } from "react";
import { FileSpreadsheet, Download, Calendar, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { Card, Button, Input, Label, Badge } from "@/components/ui/primitives";
import { Transaction } from "@/types";
import { cn, todayISO } from "@/lib/utils";
import { PrivacyNumber } from "@/components/PrivacyNumber";
import { exportFinancialReportToXLSX, filterTransactionsByDate } from "@/lib/exportExcel";

interface ExportExcelCardProps {
  transactions: Transaction[];
  userEmail?: string | null;
  onSuccess?: (msg: string) => void;
}

type PeriodOption = "all" | "this_month" | "last_month" | "this_year" | "custom";

export function ExportExcelCard({ transactions, userEmail, onSuccess }: ExportExcelCardProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodOption>("all");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);

  const { startDate, endDate, periodLabel } = useMemo(() => {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();
    const pad = (n: number) => String(n).padStart(2, "0");

    if (selectedPeriod === "this_month") {
      const start = `${year}-${pad(month + 1)}-01`;
      const lastDay = new Date(year, month + 1, 0).getDate();
      const end = `${year}-${pad(month + 1)}-${pad(lastDay)}`;
      const label = `Bulan Ini (${today.toLocaleDateString("id-ID", { month: "long", year: "numeric" })})`;
      return { startDate: start, endDate: end, periodLabel: label };
    }

    if (selectedPeriod === "last_month") {
      const prevDate = new Date(year, month - 1, 1);
      const prevYear = prevDate.getFullYear();
      const prevMonth = prevDate.getMonth();
      const start = `${prevYear}-${pad(prevMonth + 1)}-01`;
      const lastDay = new Date(prevYear, prevMonth + 1, 0).getDate();
      const end = `${prevYear}-${pad(prevMonth + 1)}-${pad(lastDay)}`;
      const label = `Bulan Lalu (${prevDate.toLocaleDateString("id-ID", { month: "long", year: "numeric" })})`;
      return { startDate: start, endDate: end, periodLabel: label };
    }

    if (selectedPeriod === "this_year") {
      return { startDate: `${year}-01-01`, endDate: `${year}-12-31`, periodLabel: `Tahun Berjalan (${year})` };
    }

    if (selectedPeriod === "custom") {
      const label =
        customStart && customEnd
          ? `Periode ${customStart} s/d ${customEnd}`
          : customStart
          ? `Mulai ${customStart}`
          : customEnd
          ? `Hingga ${customEnd}`
          : "Periode Khusus";
      return {
        startDate: customStart || undefined,
        endDate: customEnd || undefined,
        periodLabel: label,
      };
    }

    return { startDate: undefined, endDate: undefined, periodLabel: "Semua Riwayat Transaksi" };
  }, [selectedPeriod, customStart, customEnd]);

  const filtered = useMemo(
    () => filterTransactionsByDate(transactions, startDate, endDate),
    [transactions, startDate, endDate]
  );

  const summary = useMemo(() => {
    const inc = filtered.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const exp = filtered.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
    return { income: inc, expense: exp, net: inc - exp, count: filtered.length };
  }, [filtered]);

  const handleExport = async () => {
    if (filtered.length === 0) return;
    try {
      setIsExporting(true);
      setExportSuccess(false);

      const dateStr = todayISO();
      const filenameSuffix =
        selectedPeriod === "this_month"
          ? `Bulan_Ini_${dateStr.slice(0, 7)}`
          : selectedPeriod === "last_month"
          ? "Bulan_Lalu"
          : selectedPeriod === "this_year"
          ? `Tahun_${new Date().getFullYear()}`
          : selectedPeriod === "custom" && startDate && endDate
          ? `${startDate}_sd_${endDate}`
          : dateStr;

      const filename = `FinTrack_Laporan_${filenameSuffix}.xlsx`;

      await exportFinancialReportToXLSX(transactions, {
        startDate,
        endDate,
        periodLabel,
        userEmail,
        filename,
      });

      setExportSuccess(true);
      onSuccess?.(`Laporan "${filename}" berhasil diunduh!`);
      setTimeout(() => setExportSuccess(false), 4000);
    } catch (err) {
      console.error("Gagal mengekspor file Excel:", err);
      alert("Terjadi kendala saat menyusun file Excel. Silakan coba kembali.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Card className="!p-0 overflow-hidden">
      <div className="chrome-label-bar">
        <span className="flex items-center gap-2">
          <FileSpreadsheet size={13} className="text-indigo" /> Ekspor Laporan Excel (.xlsx)
        </span>
        <Badge className="bg-palesky text-indigo">Multi-sheet</Badge>
      </div>

      <div className="p-4">
        <p className="text-xs leading-relaxed text-muted-ink">
          Unduh laporan keuangan berstandar profesional lengkap dengan{" "}
          <b className="text-ink">Ringkasan Eksekutif</b>, KPI card, rekap bulanan, analisa kategori,
          serta <b className="text-ink">Buku Besar Transaksi</b> dengan AutoFilter & formula otomatis.
        </p>

        {/* Pemilihan periode. */}
        <div className="mt-4 space-y-2">
          <Label className="flex items-center gap-1.5">
            <Calendar size={13} /> Pilih Periode Laporan:
          </Label>
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5">
            {[
              { key: "all", label: "Semua Waktu" },
              { key: "this_month", label: "Bulan Ini" },
              { key: "last_month", label: "Bulan Lalu" },
              { key: "this_year", label: "Tahun Ini" },
              { key: "custom", label: "Kustom" },
            ].map((p) => {
              const isActive = selectedPeriod === p.key;
              return (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => setSelectedPeriod(p.key as PeriodOption)}
                  className={cn(
                    "rounded-[2px] border px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-chrome transition-all active:translate-y-px",
                    isActive
                      ? "border-black bg-carbon text-white shadow-chip"
                      : "border-hairline bg-white text-indigo hover:bg-palesky"
                  )}
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          {selectedPeriod === "custom" && (
            <div className="chrome-inset mt-2.5 grid grid-cols-1 gap-2 !rounded-[2px] p-3 sm:grid-cols-2">
              <div>
                <Label className="text-[10px]">Dari Tanggal</Label>
                <Input type="date" value={customStart} onChange={(e) => setCustomStart(e.target.value)} />
              </div>
              <div>
                <Label className="text-[10px]">Sampai Tanggal</Label>
                <Input type="date" value={customEnd} onChange={(e) => setCustomEnd(e.target.value)} />
              </div>
            </div>
          )}
        </div>

        {/* Ringkasan cakupan data. */}
        <div className="chrome-inset mt-4 !rounded-[2px] p-3 text-xs">
          <div className="dotted-divider flex items-center justify-between pb-2 text-muted-ink">
            <span className="font-bold uppercase tracking-chrome">Cakupan Data Terpilih</span>
            <span className="font-bold tabular-nums text-ink">
              {summary.count} transaksi ({periodLabel})
            </span>
          </div>
          <div className="mt-2.5 grid grid-cols-3 gap-2 text-center sm:text-left">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-chrome text-muted-ink">Pemasukan</p>
              <p className="mt-0.5 truncate font-bold tabular-nums text-indigo">
                <PrivacyNumber value={summary.income} />
              </p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-chrome text-muted-ink">Pengeluaran</p>
              <p className="mt-0.5 truncate font-bold tabular-nums text-ink">
                <PrivacyNumber value={summary.expense} />
              </p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-chrome text-muted-ink">Saldo Bersih</p>
              <p className="mt-0.5 truncate font-bold tabular-nums text-indigo">
                <PrivacyNumber value={summary.net} />
              </p>
            </div>
          </div>
        </div>

        {/* Fitur lembar kerja. */}
        <div className="mt-3 flex flex-wrap gap-1.5 text-[10px] font-bold uppercase tracking-chrome text-indigo">
          <span className="rounded-[2px] border border-indigo/40 bg-palesky px-2 py-0.5">✓ Multi-sheet</span>
          <span className="rounded-[2px] border border-indigo/40 bg-palesky px-2 py-0.5">✓ AutoFilter & Freeze Header</span>
          <span className="rounded-[2px] border border-indigo/40 bg-palesky px-2 py-0.5">✓ Formula Otomatis</span>
          <span className="rounded-[2px] border border-indigo/40 bg-palesky px-2 py-0.5">✓ Format Rupiah Akuntansi</span>
        </div>

        {/* Tombol ekspor. */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Button variant="submit" onClick={handleExport} disabled={isExporting || summary.count === 0}>
            {isExporting ? (
              <>
                <Loader2 size={14} className="animate-spin" /> Menyiapkan File Excel…
              </>
            ) : (
              <>
                <Download size={14} /> Unduh Laporan Excel (.xlsx)
              </>
            )}
          </Button>

          {summary.count === 0 && (
            <span className="flex items-center gap-1 text-[11px] text-muted-ink">
              <AlertCircle size={13} className="text-navgold" /> Belum ada transaksi untuk periode ini.
            </span>
          )}

          {exportSuccess && (
            <span className="flex items-center gap-1 text-[11px] font-bold text-indigo">
              <CheckCircle2 size={14} /> File Excel berhasil diunduh!
            </span>
          )}
        </div>
      </div>
    </Card>
  );
}
