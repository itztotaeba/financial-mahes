"use client";

/**
 * Tabungan & Target Tujuan — pelat chrome: ringkasan metrik inset,
 * kartu target dengan batang kemajuan warna aksen, aksi setor/ubah/hapus.
 */
import { useState } from "react";
import { Target, Plus, Calendar, CheckCircle2, Clock, Edit2, Trash2 } from "lucide-react";
import { Card, Button, Badge } from "@/components/ui/primitives";
import { formatDate } from "@/lib/utils";
import { PrivacyNumber } from "@/components/PrivacyNumber";
import { useFinanceStore } from "@/store/useFinanceStore";
import { useSavingsGoalsData } from "@/lib/selectors";
import type { SavingsGoal } from "@/types";
import { SavingsGoalModal } from "./SavingsGoalModal";
import { DepositModal } from "./DepositModal";

export function SavingsGoalsSection() {
  const {
    goals,
    totalTarget,
    totalCollected,
    totalRemaining,
    overallPercentage,
    activeCount,
    completedCount,
  } = useSavingsGoalsData();

  const deleteSavingsGoal = useFinanceStore((s) => s.deleteSavingsGoal);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<SavingsGoal | null>(null);
  const [depositGoal, setDepositGoal] = useState<SavingsGoal | null>(null);

  const handleEdit = (goal: SavingsGoal) => {
    setEditingGoal(goal);
    setModalOpen(true);
  };

  const handleCreate = () => {
    setEditingGoal(null);
    setModalOpen(true);
  };

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`Hapus target tabungan "${name}"? Data target akan dihapus.`)) {
      await deleteSavingsGoal(id);
    }
  };

  return (
    <div className="space-y-4">
      {/* Ringkasan target. */}
      <Card className="!p-0 overflow-hidden">
        <div className="chrome-label-bar">
          <span>≡ Tabungan & Target Tujuan</span>
          <Badge className="bg-palesky text-indigo">
            {activeCount} Aktif · {completedCount} Selesai
          </Badge>
        </div>
        <div className="p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-ink">
              Wujudkan impian finansial dengan rencana menabung terukur dan estimasi waktu.
            </p>
            <Button onClick={handleCreate} className="shrink-0">
              <Plus size={14} /> Buat Target Baru
            </Button>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="chrome-inset !rounded-[2px] p-3">
              <p className="text-[10px] font-bold uppercase tracking-chrome text-muted-ink">Total Target</p>
              <p className="mt-1 text-sm font-bold tabular-nums text-ink">
                <PrivacyNumber value={totalTarget} />
              </p>
              <p className="mt-0.5 text-[10px] text-muted-ink">{goals.length} target terdaftar</p>
            </div>
            <div className="chrome-inset !rounded-[2px] p-3">
              <p className="text-[10px] font-bold uppercase tracking-chrome text-muted-ink">Terkumpul</p>
              <p className="mt-1 text-sm font-bold tabular-nums text-indigo">
                <PrivacyNumber value={totalCollected} />
              </p>
              <p className="mt-0.5 text-[10px] text-muted-ink">Dana yang sudah disisihkan</p>
            </div>
            <div className="chrome-inset !rounded-[2px] p-3">
              <p className="text-[10px] font-bold uppercase tracking-chrome text-muted-ink">Sisa Dibutuhkan</p>
              <p className="mt-1 text-sm font-bold tabular-nums text-indigo">
                <PrivacyNumber value={totalRemaining} />
              </p>
              <p className="mt-0.5 text-[10px] text-muted-ink">Untuk mencapai 100% target</p>
            </div>
            <div className="chrome-inset !rounded-[2px] p-3">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-bold uppercase tracking-chrome text-muted-ink">Kemajuan</p>
                <span className="text-[11px] font-bold tabular-nums text-indigo">
                  {overallPercentage.toFixed(1)}%
                </span>
              </div>
              <div className="chrome-inset mt-2.5 h-2 overflow-hidden !rounded-[2px] !border-hairline/60 !p-0">
                <div
                  className="h-full bg-indigo transition-all duration-500"
                  style={{ width: `${Math.min(overallPercentage, 100)}%` }}
                />
              </div>
              <p className="mt-1.5 truncate text-[10px] text-muted-ink">
                {totalRemaining === 0 && totalTarget > 0
                  ? "Semua target telah tercapai!"
                  : `${activeCount} target sedang berjalan`}
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Daftar target. */}
      {goals.length === 0 ? (
        <Card className="py-8 text-center">
          <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-[4px] border border-indigo bg-palesky text-indigo shadow-chip">
            <Target size={22} />
          </div>
          <h4 className="text-sm font-black uppercase tracking-chrome text-ink">Belum ada target tabungan</h4>
          <p className="mx-auto mb-4 mt-1 max-w-sm text-xs text-muted-ink">
            Mulai rencanakan target keuangan Anda hari ini — dana darurat, liburan, pembelian gadget,
            atau impian lainnya.
          </p>
          <Button variant="submit" onClick={handleCreate}>
            <Plus size={14} /> Buat Target Tabungan Pertama
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {goals.map(({ goal, remainingAmount, progressPercentage, isCompleted, estimatedCompletionText }) => {
            const themeColor = goal.color || "#3d4f97";
            return (
              <div
                key={goal.id}
                className="glass-card flex flex-col justify-between !p-0 overflow-hidden"
              >
                <div className="chrome-label-bar">
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      className="grid h-5 w-5 shrink-0 place-items-center rounded-[2px] border border-black/30 text-white"
                      style={{ backgroundColor: themeColor }}
                    >
                      <Target size={11} />
                    </span>
                    <span className="truncate">{goal.name}</span>
                  </span>
                  {isCompleted ? (
                    <Badge className="bg-amber text-carbon">
                      <CheckCircle2 size={11} /> Tercapai
                    </Badge>
                  ) : (
                    <Badge className="bg-palesky text-indigo">Aktif</Badge>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    {goal.targetDate ? (
                      <p className="flex items-center gap-1 text-[11px] text-muted-ink">
                        <Calendar size={12} /> Target: {formatDate(goal.targetDate)}
                      </p>
                    ) : (
                      <span />
                    )}
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        onClick={() => handleEdit(goal)}
                        className="grid h-7 w-7 place-items-center rounded-[2px] border border-hairline bg-white text-indigo shadow-chip hover:bg-palesky"
                        title="Ubah Target"
                      >
                        <Edit2 size={12} />
                      </button>
                      <button
                        onClick={() => handleDelete(goal.id, goal.name)}
                        className="grid h-7 w-7 place-items-center rounded-[2px] border border-hairline bg-white text-expense shadow-chip hover:bg-brandred hover:text-white"
                        title="Hapus Target"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>

                  <div className="chrome-inset mt-3 grid grid-cols-3 gap-2 !rounded-[2px] p-2.5 text-xs">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-chrome text-muted-ink">Terkumpul</p>
                      <p className="truncate font-bold tabular-nums text-indigo">
                        <PrivacyNumber value={goal.currentAmount} />
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-chrome text-muted-ink">Target</p>
                      <p className="truncate font-bold tabular-nums text-ink">
                        <PrivacyNumber value={goal.targetAmount} />
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-chrome text-muted-ink">Sisa</p>
                      <p className="truncate font-bold tabular-nums text-indigo">
                        <PrivacyNumber value={remainingAmount} />
                      </p>
                    </div>
                  </div>

                  <div className="mt-4">
                    <div className="mb-1.5 flex items-center justify-between text-[11px]">
                      <span className="font-bold uppercase tracking-chrome text-muted-ink">
                        Kemajuan Tabungan
                      </span>
                      <span className="font-bold tabular-nums" style={{ color: themeColor }}>
                        {progressPercentage.toFixed(1)}%
                      </span>
                    </div>
                    <div className="chrome-inset h-3 overflow-hidden !rounded-[2px] !p-0">
                      <div
                        className="h-full shadow-[inset_0_1px_0_rgba(255,255,255,0.4)] transition-all duration-700"
                        style={{
                          width: `${Math.min(progressPercentage, 100)}%`,
                          backgroundColor: isCompleted ? "#ecab37" : themeColor,
                        }}
                      />
                    </div>
                  </div>

                  <div className="mt-3.5 flex items-center gap-2 rounded-[2px] bg-platinum/70 px-3 py-2 text-[11px] text-ink">
                    <Clock size={13} className="shrink-0 text-muted-ink" />
                    <span className="truncate">
                      <b>Estimasi:</b> {estimatedCompletionText}
                    </span>
                  </div>

                  <div className="dotted-divider mt-auto pt-3" />
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-[10px] uppercase tracking-chrome text-muted-ink">
                      {isCompleted ? "Sudah lunas" : "Mau nabung hari ini?"}
                    </span>
                    <Button onClick={() => setDepositGoal(goal)}>
                      <Plus size={12} /> Setor Tabungan
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <SavingsGoalModal isOpen={modalOpen} onClose={() => setModalOpen(false)} goalToEdit={editingGoal} />
      <DepositModal isOpen={Boolean(depositGoal)} onClose={() => setDepositGoal(null)} goal={depositGoal} />
    </div>
  );
}
