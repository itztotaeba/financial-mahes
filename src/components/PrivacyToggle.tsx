"use client";

/**
 * PrivacyToggle — chip chrome 👁️ / 🙈 untuk menyembunyikan/menampilkan
 * seluruh angka uang. Dirender setelah preferensi localStorage terbaca
 * (`ready`) supaya ikon tidak berkedip saat dimuat dalam mode privasi.
 */
import { usePrivacy } from "@/contexts/PrivacyContext";
import { cn } from "@/lib/utils";

export function PrivacyToggle({ className }: { className?: string }) {
  const { isPrivacyMode, ready, togglePrivacyMode } = usePrivacy();

  if (!ready) {
    return <span className="h-7 w-7 shrink-0" aria-hidden />;
  }

  return (
    <button
      type="button"
      onClick={togglePrivacyMode}
      aria-pressed={isPrivacyMode}
      title={isPrivacyMode ? "Tampilkan angka" : "Sembunyikan angka"}
      aria-label={isPrivacyMode ? "Tampilkan angka" : "Sembunyikan angka"}
      className={cn(
        "grid h-7 w-7 shrink-0 place-items-center rounded-[2px] border shadow-chip transition-all active:translate-y-px",
        isPrivacyMode
          ? "border-[#b57f1d] bg-amber text-carbon"
          : "border-hairline bg-white text-ink hover:bg-palesky",
        className
      )}
    >
      <span
        key={String(isPrivacyMode)}
        className="animate-privacy-toggle grid place-items-center text-sm leading-none"
        aria-hidden
      >
        {isPrivacyMode ? "🙈" : "👁️"}
      </span>
    </button>
  );
}
