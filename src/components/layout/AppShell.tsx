"use client";

/**
 * AppShell — kerangka aplikasi yang dibungkus di RootLayout.
 * Tanggung jawab:
 *  1. Memanggil store.hydrate() sekali saat mount (load localStorage + cek sesi Supabase).
 *     Tanpa langkah ini, semua halaman akan terjebak di state "Memuat data lokal…".
 *  2. Menyediakan chrome console (nav carbon, left rail, subnav, footer)
 *     + BottomTabBar mobile + modal transaksi global untuk seluruh halaman
 *     (kecuali /login yang tampil fullscreen).
 *  3. Sinkronisasi multi-device (tanpa websocket — REST polling ringan):
 *     - Polling watermark tiap 20 detik: perubahan device A muncul di device B
 *       tanpa refresh manual.
 *     - BroadcastChannel: tab lain di perangkat yang sama ikut ter-update.
 *     - Fokus tab / visibilitychange: pull-on-load saat user kembali ke tab.
 */
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { ChromeNavBar, ChromeSubnav, ChromeLeftRail, ChromeFooter } from "./Chrome";
import { BottomTabBar } from "./BottomTabBar";
import { GlobalTransactionModal } from "@/components/transaction/GlobalTransactionModal";
import { PrivacyProvider } from "@/contexts/PrivacyContext";
import { useFinanceStore } from "@/store/useFinanceStore";
import { localStorageHelpers } from "@/lib/storage";

/** Nama kanal broadcast antar-tab pada perangkat yang sama. */
const BC_CHANNEL = "financial-mahes-sync";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const hydrate = useFinanceStore((s) => s.hydrate);
  const userId = useFinanceStore((s) => s.userId);

  // Hydrasi store dari localStorage — hanya sekali per sesi browser.
  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  /**
   * Sinkronisasi multi-device REALTIME — TANPA membuka koneksi wss://.
   * ---------------------------------------------------------------------
   * Keputusan teknis (Senior Frontend Engineer):
   * Supabase Realtime berbasis websocket sering gagal di jaringan tertentu
   * (proxy, firewall, sebagian ISP) dan meninggalkan error merah di console:
   *   "WebSocket connection to 'wss://.../realtime/v1/websocket' failed"
   * Karena aplikasi sudah punya jalur sinkron ringan berbasis REST (HTTPS),
   * kita TIDAK memakai channel realtime sama sekali. Sebagai gantinya:
   *   - Polling `refreshIfStale()` tiap 20 detik saat tab aktif & online.
   *     Fungsi ini hanya mengirim 2 query ringan (head-count + updated_at
   *     terbaru) dan menarik data penuh HANYA bila watermark cloud berubah.
   *   - Refresh otomatis saat user kembali ke tab (focus/visibilitychange).
   *   - BroadcastChannel untuk tab lain di perangkat yang sama (lihat effect
   *     berikutnya).
   * Hasilnya: device B melihat perubahan device A dalam <=20 detik tanpa
   * refresh manual, dan console bersih dari error websocket.
   */
  useEffect(() => {
    if (!userId) return; // hanya untuk user yang login (data cloud)
    let interval: ReturnType<typeof setInterval> | null = null;

    const startPolling = () => {
      if (interval) return;
      interval = setInterval(() => {
        if (document.visibilityState === "visible" && navigator.onLine) {
          void useFinanceStore.getState().refreshIfStale();
        }
      }, 20_000); // 20 detik — hemat kuota, tetap terasa real-time
    };

    const stopPolling = () => {
      if (interval) {
        clearInterval(interval);
        interval = null;
      }
    };

    // Tarik segera saat login/mount, lalu nyalakan polling.
    void useFinanceStore.getState().refreshIfStale();
    startPolling();

    // Jeda polling saat tab tersembunyi (hemat baterai/CPU), lanjut saat aktif.
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        void useFinanceStore.getState().refreshIfStale();
        startPolling();
      } else {
        stopPolling();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stopPolling();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [userId]);

  /**
   * Sinkron antar-tab (perangkat yang sama) + pull-on-focus:
   * - BroadcastChannel: setiap CRUD local men-notify tab lain untuk re-pull.
   * - focus/visibilitychange: panggil refreshIfStale (hemat — hanya pull bila
   *   watermark cloud ternyata lebih baru).
   */
  useEffect(() => {
    let bc: BroadcastChannel | null = null;
    try {
      bc = new BroadcastChannel(BC_CHANNEL);
      bc.onmessage = (e: MessageEvent) => {
        if (e.data?.type === "logged-out") {
          // Tab lain di perangkat yang sama baru saja logout: bersihkan
          // seluruh data lokal & state di tab ini juga.
          localStorageHelpers.clearAll();
          useFinanceStore.setState({
            transactions: [],
            budgets: [],
            savingsGoals: [],
            userId: null,
            email: null,
            pushPending: false,
            lastSyncedAt: 0,
          });
          return;
        }
        if (e.data?.type === "cloud-changed" && useFinanceStore.getState().userId) {
          void useFinanceStore.getState().pullFromCloud();
        }
      };
    } catch {
      /* BroadcastChannel tidak didukung -> skip */
    }

    const onVisible = () => {
      if (document.visibilityState === "visible") {
        void useFinanceStore.getState().refreshIfStale();
      }
    };
    window.addEventListener("focus", onVisible);
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      window.removeEventListener("focus", onVisible);
      document.removeEventListener("visibilitychange", onVisible);
      bc?.close();
    };
  }, []);

  // Halaman login punya tampilan sendiri (tanpa sidebar/modal).
  if (pathname?.startsWith("/login")) {
    return <PrivacyProvider>{children}</PrivacyProvider>;
  }

  return (
    <PrivacyProvider>
      <div className="flex min-h-screen text-ink">
        {/* Left rail carbon (desktop) + kolom chrome: nav / subnav / konten / footer. */}
        <ChromeLeftRail />
        <div className="flex min-w-0 flex-1 flex-col">
          <ChromeNavBar />
          <ChromeSubnav />
          {/* Ruang bawah ekstra untuk BottomTabBar mobile. */}
          <main className="min-w-0 flex-1 px-3 pb-24 pt-4 sm:px-4 md:pb-6 lg:px-6">
            {children}
          </main>
          <ChromeFooter />
        </div>
        {/* Navigasi bawah khusus mobile. */}
        <BottomTabBar />
        {/* Modal global tambah/edit transaksi — dipanggil via window.openTransactionModal */}
        <GlobalTransactionModal />
      </div>
    </PrivacyProvider>
  );
}
