import { defineConfig } from "@playwright/test";

import base from "./playwright.config";

/**
 * Ana ekranların görüntüsünü tests/visual/ekranlar/ içine kaydeder.
 * CI'da çalışmaz. Değişiklik `git diff` ile görülür; otomatik karşılaştırma ertelendi (K-38).
 */
export default defineConfig({
  ...base,
  testDir: "./tests/visual",
  // Görüntü hareketin ortasına denk gelmesin; hareketin kendisi hareket.spec.ts'te denenir.
  use: { ...base.use, contextOptions: { reducedMotion: "reduce" } },
  projects: [
    ...[360, 768, 1280].map((width) => ({
      name: String(width),
      use: { viewport: { width, height: 800 } },
    })),
    // Karanlık tema yalnızca renk değiştirir; ana ekranlar ve iki uç genişlik yeter.
    ...[360, 1280].map((width) => ({
      name: `${width}-karanlik`,
      grep: / (ana-sayfa|ornek-rapor|rehber|hakkinda|giris|panel|rapor|motosikletler|motosiklet-duzenle|fotograf-ekle|karsilastirma)$/,
      use: {
        viewport: { width, height: 800 },
        colorScheme: "dark" as const,
      },
    })),
  ],
});
