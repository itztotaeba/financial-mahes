import type { Metadata } from "next";
import "./globals.css";
import { AppShell } from "@/components/layout/AppShell";

/*
  Tipografi global: Arial / Arial Black (web-safe, tanpa webfont) —
  sesuai DESIGN.md "console chrome". Token CSS ada di globals.css.
*/

export const metadata: Metadata = {
  title: "FinTrack",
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
        {/* AppShell: hydrate store + chrome console (nav/rail/footer) + modal global */}
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
