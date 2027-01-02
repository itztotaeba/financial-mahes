import type { Config } from "tailwindcss";

/**
 * Design system "Console Chrome" (DESIGN.md — analisis Nintendo.com 2001).
 * Nama warna semantik lama (ink/canvas/income/expense/primary/lilac) dipetakan
 * ulang ke palet chrome agar utilitas lama ikut bergaya; token chrome baru
 * memakai nama sesuai DESIGN.md.
 */
const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Arial", "Helvetica", "system-ui", "sans-serif"],
        ui: ["Arial", "Helvetica", "system-ui", "sans-serif"],
        heading: ["Arial Black", "Arial Bold", "Arial", "sans-serif"],
        data: ["Arial", "Helvetica", "system-ui", "sans-serif"],
      },
      colors: {
        // ── Nama semantik lama → palet console chrome ──
        ink: "#21242e", // carbon navy — teks utama di permukaan terang
        canvas: "#7a8aba", // periwinkle metallic — body aplikasi
        income: "#3d4f97", // chrome indigo — nominal pemasukan
        expense: "#e60012", // nintendo red — delta negatif / alert / destruktif
        primary: "#3d4f97", // chrome indigo — link & state aktif
        lilac: "#acace7", // pale lavender

        // ── Token DESIGN.md ──
        carbon: "#21242e", // command slab: nav, footer, tile featured
        chrome: "#7a8aba", // periwinkle metallic
        periwinkle: "#8ba1d4", // raised mid panel
        palesky: "#9fbee7", // subnav strip / inset terang
        lavender: "#acace7",
        ice: "#c0d5e6", // sorotan bulan berjalan pada grafik
        indigo: "#3d4f97", // chrome-indigo: bevel border / shadow line
        mutedindigo: "#60619c", // tab nonaktif / chrome recessed
        platinum: "#dedede", // permukaan baris / inset konten
        hairline: "#5a5f8c", // pembatas bevel
        amber: "#ecab37", // chip utilitas / badge
        signal: "#f68d1f", // semua cue "maju" (submit, panah)
        navgold: "#e48600", // kata menu nav utama
        brandred: "#e60012",
        systemteal: "#206479",
        gamesred: "#a7282b",
      },
      boxShadow: {
        // Bevel pelat: highlight atas + garis bayangan chrome-indigo di bawah.
        glass: "inset 0 1px 0 rgba(255,255,255,0.6), 0 2px 0 rgba(61,79,151,0.55)",
        "glass-lg":
          "inset 0 1px 0 rgba(255,255,255,0.6), 0 3px 0 #3d4f97, 0 8px 16px rgba(33,36,46,0.28)",
        // Chip terbevel (tombol utilitas).
        chip: "inset 0 1px 0 rgba(255,255,255,0.5), 0 2px 0 rgba(33,36,46,0.45)",
        // Field inset (terbenam ke dalam pelat).
        "inset-field": "inset 0 1px 2px rgba(33,36,46,0.28)",
      },
      letterSpacing: {
        chrome: "0.5px",
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":
          "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },
    },
  },
  plugins: [],
};
export default config;
