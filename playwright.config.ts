import { defineConfig } from "@playwright/test";

import { readLocalSupabase } from "./tests/local-supabase";

const PORT = 3100;
/** Veritabanı yanıtı geciktirilen ikinci sunucu (tests/slow-supabase.ts) */
const SLOW_PORT = 3102;
const SLOW_SUPABASE_PORT = 3101;
const SLOW_TESTS = /yavas-veritabani\.spec\.ts/;
const isCI = Boolean(process.env.CI);

// Testler ve uygulama yerel Supabase'i kullanır (önce: npm run db:start). Değerler bir
// kez okunur; test işçileri aynı ortam değişkenlerini devralır. .env.local ezilir.
if (!process.env.E2E_MAIL_URL) {
  const local = readLocalSupabase();
  process.env.SUPABASE_URL = local.url;
  process.env.SUPABASE_PUBLISHABLE_KEY = local.publishableKey;
  process.env.SUPABASE_SECRET_KEY = local.secretKey;
  process.env.E2E_MAIL_URL = local.mailUrl;
}

// MOCK sağlayıcı: ücretli servise bağlanmaz ve yalnızca yerel veritabanıyla açılır.
process.env.AI_PROVIDER = "mock";

export default defineConfig({
  testDir: "./tests/e2e",
  globalSetup: "./tests/e2e/global-setup.ts",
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
      testIgnore: SLOW_TESTS,
      use: {
        viewport: { width: 360, height: 740 },
        isMobile: true,
        hasTouch: true,
      },
    },
    {
      name: "masaustu-1280",
      testIgnore: SLOW_TESTS,
      use: { viewport: { width: 1280, height: 800 } },
    },
    {
      // Ekran genişliklerini testin kendisi değiştirir.
      name: "yavas-veritabani",
      testMatch: SLOW_TESTS,
      use: { baseURL: `http://localhost:${SLOW_PORT}` },
    },
  ],
  // Sunucular sırayla açılır: ikinci uygulama, birincinin derlemesini kullanır.
  webServer: [
    {
      // Testler üretim derlemesinde çalışır. CI'da derleme ayrı bir adımdır.
      command: isCI
        ? `npm run start -- -p ${PORT}`
        : `npm run build && npm run start -- -p ${PORT}`,
      url: `http://localhost:${PORT}`,
      timeout: 120_000,
    },
    {
      command: "node tests/slow-supabase.ts",
      port: SLOW_SUPABASE_PORT,
      env: {
        SLOW_SUPABASE_TARGET: process.env.SUPABASE_URL ?? "",
        SLOW_SUPABASE_PORT: String(SLOW_SUPABASE_PORT),
      },
    },
    {
      command: `npm run start -- -p ${SLOW_PORT}`,
      url: `http://localhost:${SLOW_PORT}`,
      env: { SUPABASE_URL: `http://127.0.0.1:${SLOW_SUPABASE_PORT}` },
    },
  ],
});
