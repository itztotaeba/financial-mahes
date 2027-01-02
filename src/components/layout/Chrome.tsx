"use client";

/**
 * Chrome "console chrome" (DESIGN.md): nav carbon + subnav pale-sky +
 * left rail tab rotated + footer chamfered. Menggantikan sidebar kaca lama.
 */
import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { useFinanceStore } from "@/store/useFinanceStore";
import { PrivacyToggle } from "@/components/PrivacyToggle";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard" },
  { href: "/transaksi", label: "Transaksi" },
  { href: "/anggaran", label: "Anggaran" },
  { href: "/laporan", label: "Laporan" },
  { href: "/pengaturan", label: "Pengaturan" },
];

function isActive(pathname: string | null, href: string) {
  if (!pathname) return false;
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

/** Nav utama carbon: logo pill + kata menu nav-gold + halftone + cari + profil. */
export function ChromeNavBar() {
  const pathname = usePathname();
  const router = useRouter();
  const email = useFinanceStore((s) => s.email);
  const [query, setQuery] = useState("");

  const initials = (email?.split("@")[0] ?? "MA").slice(0, 2).toUpperCase();

  return (
    <header className="carbon-slab halftone !rounded-none flex h-11 items-center gap-3 border-x-0 border-t-0 px-3 sm:gap-4">
      <Link
        href="/"
        className="grid shrink-0 place-items-center rounded-full border border-black bg-white px-3 py-0.5 shadow-chip"
      >
        <span className="font-heading text-[15px] font-black leading-tight text-brandred">
          FinTrack
        </span>
      </Link>

      <nav className="hidden items-center gap-5 md:flex" aria-label="Navigasi utama">
        {NAV_ITEMS.map(({ href, label }) => {
          const active = isActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "border-b-2 pb-0.5 text-[13px] font-bold uppercase tracking-chrome transition-colors",
                active
                  ? "border-amber text-amber"
                  : "border-transparent text-navgold hover:text-amber"
              )}
            >
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Blok dot-matrix dekoratif (speaker grille). */}
      <div className="halftone hidden h-6 w-20 shrink-0 lg:block" aria-hidden />
      <div className="flex-1" />

      <form
        className="hidden items-center gap-1.5 sm:flex"
        onSubmit={(e) => {
          e.preventDefault();
          router.push(
            query.trim() ? `/transaksi?q=${encodeURIComponent(query.trim())}` : "/transaksi"
          );
          setQuery("");
        }}
      >
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari transaksi…"
          aria-label="Cari transaksi"
          className="h-6 w-36 rounded-[2px] border border-hairline bg-white px-2 text-xs text-ink shadow-inset-field outline-none placeholder:text-muted-ink/70 focus:border-indigo lg:w-48"
        />
        <button
          type="submit"
          className="h-6 rounded-[2px] border border-[#b57f1d] bg-amber px-2.5 text-[11px] font-bold uppercase tracking-chrome text-carbon shadow-chip hover:bg-navgold"
        >
          Go
        </button>
      </form>

      <span className="hidden h-6 w-px bg-hairline sm:block" aria-hidden />

      <PrivacyToggle />

      {email ? (
        <Link
          href="/pengaturan"
          className="flex shrink-0 items-center gap-2"
          title="Akun & pengaturan"
        >
          <span className="grid h-7 w-7 place-items-center rounded-full border border-indigo bg-palesky text-[10px] font-bold text-carbon">
            {initials}
          </span>
          <span className="hidden max-w-[120px] truncate text-xs font-bold uppercase tracking-chrome text-white sm:inline">
            {email.split("@")[0]}
          </span>
          <span className="text-[10px] text-palesky" aria-hidden>
            ▾
          </span>
        </Link>
      ) : (
        <Link
          href="/login"
          className="shrink-0 text-[13px] font-bold uppercase tracking-chrome text-navgold hover:text-amber"
        >
          Masuk
        </Link>
      )}
    </header>
  );
}

const SUBNAV_ITEMS = [
  { href: "/", label: "Ringkasan" },
  { href: "/pengaturan#bantuan", label: "Bantuan" },
  { href: "/pengaturan#keamanan", label: "Keamanan" },
  { href: "/pengaturan#privasi", label: "Privasi" },
  { href: "/pengaturan#kontak", label: "Kontak" },
];

/** Strip sekunder pale-sky + status sinkron di kanan. */
export function ChromeSubnav() {
  const userId = useFinanceStore((s) => s.userId);
  const lastSyncedAt = useFinanceStore((s) => s.lastSyncedAt);

  const syncLabel =
    userId && lastSyncedAt > 0
      ? `Terakhir sinkron: ${new Date(lastSyncedAt)
          .toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" })
          .toUpperCase()} · ${new Date(lastSyncedAt).toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
        })}`
      : "Mode lokal · data di perangkat";

  return (
    <div className="flex h-6 items-center border-b border-indigo bg-palesky px-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.5)]">
      <nav className="flex items-center overflow-x-auto" aria-label="Navigasi sekunder">
        {SUBNAV_ITEMS.map(({ href, label }, i) => (
          <span key={href} className="flex items-center">
            {i > 0 && <span className="h-3 w-px bg-indigo/50" aria-hidden />}
            <Link
              href={href}
              className="whitespace-nowrap px-3 text-[10px] font-bold uppercase tracking-chrome text-ink hover:bg-white/50"
            >
              {label}
            </Link>
          </span>
        ))}
      </nav>
      <p className="ml-auto hidden whitespace-nowrap pl-3 text-[10px] font-bold uppercase tracking-chrome text-indigo sm:block">
        {syncLabel}
      </p>
    </div>
  );
}

/** Left rail carbon: mark F, tab rotated, chip bantuan & keluar. */
export function ChromeLeftRail() {
  const pathname = usePathname();
  const router = useRouter();
  const email = useFinanceStore((s) => s.email);
  const logout = useFinanceStore((s) => s.logout);

  return (
    <aside className="hidden w-7 shrink-0 flex-col border-r border-black bg-carbon md:flex">
      <Link
        href="/"
        className="grid h-7 w-7 shrink-0 place-items-center bg-palesky font-heading text-[13px] font-black text-carbon"
        title="FinTrack"
      >
        F
      </Link>

      <nav className="flex flex-1 flex-col" aria-label="Navigasi rail">
        {NAV_ITEMS.map(({ href, label }) => {
          const active = isActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative grid min-h-[96px] flex-1 place-items-center border-b border-hairline/40 transition-colors",
                active ? "text-white" : "text-palesky/80 hover:bg-white/5 hover:text-white"
              )}
            >
              {active && (
                <span className="absolute inset-y-0 left-0 w-[3px] bg-brandred" aria-hidden />
              )}
              <span className="rotate-180 text-[10px] font-bold uppercase tracking-chrome [writing-mode:vertical-rl]">
                {label}
              </span>
            </Link>
          );
        })}
      </nav>

      <Link
        href="/pengaturan#bantuan"
        title="Bantuan"
        className="grid h-7 w-7 shrink-0 place-items-center border-t border-hairline/40 text-xs text-palesky hover:bg-white/10 hover:text-white"
      >
        ?
      </Link>
      <button
        onClick={() => (email ? logout() : router.push("/login"))}
        title={email ? "Keluar" : "Masuk"}
        className="grid h-7 w-7 shrink-0 place-items-center border-t border-hairline/40 text-xs text-palesky hover:bg-white/10 hover:text-white"
      >
        ⏻
      </button>
    </aside>
  );
}

/** Footer slab carbon dengan sudut atas chamfered. */
export function ChromeFooter() {
  const userId = useFinanceStore((s) => s.userId);

  return (
    <footer className="chamfer-top halftone mb-16 mt-auto bg-carbon px-6 pb-3 pt-4 text-[10px] text-palesky md:mb-0">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
        <p className="uppercase tracking-chrome">
          ©2027 FinTrack · Catat, pantau, kendalikan uangmu
        </p>
        <div className="ml-auto flex items-center gap-4">
          <Link
            href="/pengaturan#privasi"
            className="font-bold uppercase tracking-chrome hover:text-white"
          >
            Kebijakan Privasi
          </Link>
          <span className="rounded-[2px] border border-[#b57f1d] bg-amber px-2 py-0.5 font-bold uppercase tracking-chrome text-carbon">
            {userId ? "Terenkripsi · Aman" : "Mode Lokal · Aman"}
          </span>
        </div>
      </div>
    </footer>
  );
}
