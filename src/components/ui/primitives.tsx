import { forwardRef } from "react";
import { cn } from "@/lib/utils";

/** Pelat chrome dasar — permukaan putih terbevel (console chrome). */
export const Card = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("glass-card p-4", className)}
      {...props}
    />
  )
);
Card.displayName = "Card";

/**
 * Tombol chrome (DESIGN.md):
 * - primary  : chip amber, teks carbon (utilitas).
 * - submit   : signal orange, teks putih (aksi maju / submit).
 * - danger   : brand red, teks putih (destruktif).
 * - outline  : slab carbon, teks putih (sekunder).
 * - ghost    : teks indigo tanpa permukaan.
 * Semua uppercase 11px bold + tracking 0.5px, sudut 2px, bevel chip.
 */
type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "submit" | "danger" | "ghost" | "outline";
};

export function Button({ className, variant = "primary", ...props }: ButtonProps) {
  const variants: Record<string, string> = {
    primary:
      "bg-amber text-carbon border border-[#b57f1d] shadow-chip hover:bg-navgold",
    submit:
      "bg-signal text-white border border-[#c56a0e] shadow-chip hover:brightness-105",
    danger:
      "bg-brandred text-white border border-[#a3000d] shadow-chip hover:brightness-110",
    ghost: "text-indigo hover:bg-white/50",
    outline:
      "bg-carbon text-white border border-black shadow-chip hover:bg-black",
  };
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-[2px] px-3.5 py-2 text-[11px] font-bold uppercase tracking-chrome transition-all active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}

/** Badge chrome — chip kecil uppercase (status / kategori). */
export function Badge({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-[2px] px-2 py-0.5 text-[10px] font-bold uppercase tracking-chrome",
        className
      )}
    >
      {children}
    </span>
  );
}

/** Input form chrome — field putih terbenam, sudut 2px. */
export const Input = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "w-full rounded-[2px] border border-hairline bg-white px-2.5 py-1.5 text-xs text-ink shadow-inset-field outline-none transition placeholder:text-muted-ink/70 focus:border-indigo focus:ring-1 focus:ring-indigo/40",
        className
      )}
      {...props}
    />
  )
);
Input.displayName = "Input";

/** Label field — suara chrome uppercase. */
export function Label({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <label className={cn("mb-1 block text-[11px] font-bold uppercase tracking-chrome text-indigo", className)}>
      {children}
    </label>
  );
}
