"use client";

/**
 * BottomTabBar — navigasi bawah carbon khusus MOBILE (md:hidden).
 * Struktur: Home | Transaksi | [FAB Tambah] | Anggaran | Analisis.
 * FAB memanggil modal transaksi global; href "/add" tetap menjadi
 * fallback deep-link.
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Receipt, Plus, BarChart3, Target } from "lucide-react";
import { cn } from "@/lib/utils";

interface TabItem {
  href: string;
  icon: React.ElementType;
  label: string;
}

const LEFT_TABS: TabItem[] = [
  { href: "/", icon: LayoutDashboard, label: "Home" },
  { href: "/transaksi", icon: Receipt, label: "Transaksi" },
];

const RIGHT_TABS: TabItem[] = [
  { href: "/anggaran", icon: Target, label: "Anggaran" },
  { href: "/laporan", icon: BarChart3, label: "Analisis" },
];

function isActive(pathname: string | null, href: string) {
  if (!pathname) return false;
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

function TabButton({ item }: { item: TabItem }) {
  const pathname = usePathname();
  const active = isActive(pathname, item.href);
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex flex-1 flex-col items-center justify-center gap-0.5 py-2 transition-colors",
        active ? "text-amber" : "text-palesky/70 active:text-palesky"
      )}
    >
      <Icon size={20} strokeWidth={active ? 2.4 : 2} />
      <span className="text-[10px] font-bold uppercase leading-tight tracking-chrome">
        {item.label}
      </span>
    </Link>
  );
}

/** FAB tengah — chip signal orange "Tambah Transaksi". */
function CenterFab() {
  const openModal = () => {
    window.openTransactionModal?.();
  };

  return (
    <div className="relative flex flex-1 justify-center">
      <span className="h-12" aria-hidden />
      <Link
        href="/add"
        onClick={openModal}
        aria-label="Tambah transaksi"
        className={cn(
          "absolute -top-5 grid h-12 w-12 place-items-center rounded-[4px]",
          "border border-[#c56a0e] bg-signal text-white shadow-chip",
          "transition-all hover:brightness-105 active:translate-y-px"
        )}
      >
        <Plus size={24} strokeWidth={2.6} />
      </Link>
      <span className="absolute bottom-1 text-[10px] font-bold uppercase leading-none tracking-chrome text-palesky/70">
        Tambah
      </span>
    </div>
  );
}

export function BottomTabBar() {
  return (
    <nav
      aria-label="Navigasi bawah"
      className={cn(
        "halftone fixed bottom-0 left-0 right-0 z-40 border-t border-black bg-carbon md:hidden",
        "pb-[max(0.5rem,env(safe-area-inset-bottom))]"
      )}
    >
      <div className="mx-auto flex max-w-md items-stretch px-2">
        {LEFT_TABS.map((item) => (
          <TabButton key={item.href} item={item} />
        ))}
        <CenterFab />
        {RIGHT_TABS.map((item) => (
          <TabButton key={item.href} item={item} />
        ))}
      </div>
    </nav>
  );
}
