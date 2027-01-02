"use client";

/**
 * EmptyState — kondisi "belum ada data" bergaya console chrome:
 * chip ikon pale-sky, judul display uppercase, CTA signal orange.
 */
import type { ReactNode } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/primitives";

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  compact?: boolean;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  compact = false,
}: EmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center ${
        compact ? "py-8" : "py-14"
      }`}
    >
      <span className="grid h-14 w-14 place-items-center rounded-[4px] border border-indigo bg-palesky text-indigo shadow-chip">
        {icon}
      </span>
      <h3 className="mt-4 text-sm font-black uppercase tracking-chrome text-ink">{title}</h3>
      <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-muted-ink">{description}</p>
      {actionLabel && onAction && (
        <Button variant="submit" onClick={onAction} className="mt-5">
          <Plus size={14} />
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
