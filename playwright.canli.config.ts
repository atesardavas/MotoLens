import { defineConfig } from "@playwright/test";

/**
 * Yayındaki siteyi dener: npm run test:canli. Yerel sunucu açmaz, CI'da çalışmaz.
 * Oturumlu akış yalnızca CANLI_EPOSTA ve CANLI_SIFRE verilirse çalışır (docs/YAYINLAMA.md).
 */
export default defineConfig({
  testDir: "./tests/canli",
  // Tek hesap kullanılır; aynı anda yalnızca bir analiz çalışabilir (K-32).
  workers: 1,
  reporter: "list",
  use: {
    baseURL: process.env.CANLI_ADRES || "https://motolens-gilt.vercel.app",
    browserName: "chromium",
    locale: "tr-TR",
    // Ekran görüntüsü ve iz kaydı yok; metin kaydını testteki afterEach ve signIn önler.
    screenshot: "off",
    trace: "off",
    launchOptions: {
      executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined,
    },
  },
  projects: [
    {
      name: "mobil-360",
      use: {
        viewport: { width: 360, height: 740 },
        isMobile: true,
        hasTouch: true,
      },
    },
    {
      name: "masaustu-1280",
      use: { viewport: { width: 1280, height: 800 } },
    },
  ],
});
