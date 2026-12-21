import { defineConfig } from "@playwright/test";

const PORT = 3100;
const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: isCI,
  reporter: isCI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    browserName: "chromium",
    locale: "tr-TR",
    screenshot: "only-on-failure",
    launchOptions: {
      // Tarayıcısı hazır gelen ortamlar (ör. bulut oturumu) yolu buradan verir.
      // Boşsa Playwright kendi kurduğu Chromium'u kullanır.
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
  webServer: {
    // Testler üretim derlemesinde çalışır. CI'da derleme ayrı bir adımdır.
    command: isCI
      ? `npm run start -- -p ${PORT}`
      : `npm run build && npm run start -- -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    timeout: 120_000,
  },
});
