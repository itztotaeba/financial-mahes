import type { Metadata } from "next";
import "./globals.css";
import { AppShell } from "@/components/layout/AppShell";

/*
  Tipografi global: Lora (heading/brand, serif) + IBM Plex Sans (body/UI/angka).
  Di-load langsung dari Google Fonts lewat stylesheet <link> di bawah —
  fetchen terjadi saat runtime browser, jadi tidak memakai loader
  next/font/google yang bermasalah di CI Vercel (Next 14.2.5).
  Token CSS-nya ada di src/app/globals.css (:root --font-heading/--font-body/
  --font-numbers); utilitas .font-data memberi tabular-nums pada angka.
*/

export const metadata: Metadata = {
  title: "Financial Mahes",
  description:
    "Catat, lihat pola, dan kendalikan uangmu — semuanya dari satu tempat.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="font-sans text-ink antialiased">
        {/* Google Fonts: Lora (heading 500/600/700) + IBM Plex Sans (400/500/600/700).
            Preconnect mempercepat fetch; stylesheet dimuat saat runtime. */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* Root layout: stylesheet applies ke seluruh rute (bukan per-halaman). */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=Lora:wght@500;600;700&display=swap"
        />
        {/* AppShell: hydrate store localStorage + sidebar + modal transaksi global */}
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
