import type { Page } from "@playwright/test";

import { signedInTest, test as anonymousTest } from "../e2e/fixtures";

const publicScreens = [
  { name: "ana-sayfa", path: "/" },
  { name: "giris", path: "/giris" },
  { name: "kayit", path: "/kayit" },
  { name: "kayit-gonderildi", path: "/kayit?durum=gonderildi" },
  { name: "sifremi-unuttum", path: "/sifremi-unuttum" },
];

const signedInScreens = [
  { name: "panel", path: "/panel" },
  { name: "panel-bos", path: "/panel?durum=bos" },
  { name: "analizler", path: "/analizler" },
  { name: "yeni-analiz", path: "/analizler/yeni" },
  { name: "analiz-durumu", path: "/analizler/ornek-bekleyen" },
  { name: "analiz-hatasi", path: "/analizler/ornek-hatali" },
  { name: "rapor", path: "/analizler/ornek-rapor" },
  { name: "profil", path: "/profil" },
];

async function capture(
  page: Page,
  { name, path }: { name: string; path: string },
  project: string,
) {
  await page.goto(path, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  // Test hesabının rastgele adresi her çalıştırmada görüntüyü değiştirmesin.
  await page.locator("dd").evaluateAll((elements) => {
    for (const element of elements) {
      if (element.textContent.includes("@")) {
        element.textContent = "ad@ornek.com";
      }
    }
  });
  // Pencere sayfa boyuna uzatılır; sabit alt menü görüntünün ortasında kalmaz.
  const width = page.viewportSize()?.width ?? 0;
  const height = await page.evaluate(
    () => document.documentElement.scrollHeight,
  );
  await page.setViewportSize({ width, height });
  await page.screenshot({
    path: `tests/visual/ekranlar/${name}-${project}.png`,
    fullPage: true,
  });
}

for (const screen of publicScreens) {
  anonymousTest(screen.name, async ({ page }, { project }) =>
    capture(page, screen, project.name),
  );
}
for (const screen of signedInScreens) {
  signedInTest(screen.name, async ({ page }, { project }) =>
    capture(page, screen, project.name),
  );
}
