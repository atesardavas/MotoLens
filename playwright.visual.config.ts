import { defineConfig } from "@playwright/test";

import base from "./playwright.config";

/**
 * Ana ekranların görüntüsünü tests/visual/ekranlar/ içine kaydeder.
 * CI'da çalışmaz; görüntü karşılaştırması (görsel regresyon) FAZ-10'dadır.
 */
export default defineConfig({
  ...base,
  testDir: "./tests/visual",
  projects: [
    ...[360, 768, 1280].map((width) => ({
      name: String(width),
      use: { viewport: { width, height: 800 } },
    })),
    // Karanlık tema yalnızca renk değiştirir; ana ekranlar ve iki uç genişlik yeter.
    ...[360, 1280].map((width) => ({
      name: `${width}-karanlik`,
      grep: / (ana-sayfa|giris|panel|rapor|motosikletler|motosiklet-duzenle|fotograf-ekle)$/,
      use: {
        viewport: { width, height: 800 },
        colorScheme: "dark" as const,
      },
    })),
  ],
});
