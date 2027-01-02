"use client";

/**
 * Header halaman — judul display Arial Black uppercase + subteks.
 * Aksi akun/privasi kini berada di ChromeNavBar (shell), bukan di sini.
 */
export function Header({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
  /** Deprecated: drawer mobile sudah digantikan BottomTabBar. */
  onMenuClick?: () => void;
}) {
  return (
    <header className="mb-4">
      <h1 className="page-title truncate text-xl font-black uppercase text-ink text-glass-shadow sm:text-2xl">
        {title}
      </h1>
      {subtitle && <p className="mt-0.5 truncate text-xs text-muted-ink">{subtitle}</p>}
    </header>
  );
}
