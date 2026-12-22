import { test } from "@playwright/test";

const screens = [
  { name: "ana-sayfa", path: "/" },
  { name: "giris", path: "/giris" },
  { name: "kayit", path: "/kayit" },
  { name: "panel", path: "/panel" },
  { name: "panel-bos", path: "/panel?durum=bos" },
  { name: "analizler", path: "/analizler" },
  { name: "yeni-analiz", path: "/analizler/yeni" },
  { name: "analiz-durumu", path: "/analizler/ornek-bekleyen" },
  { name: "analiz-hatasi", path: "/analizler/ornek-hatali" },
  { name: "rapor", path: "/analizler/ornek-rapor" },
  { name: "profil", path: "/profil" },
];

for (const { name, path } of screens) {
  test(name, async ({ page }, { project }) => {
    await page.goto(path, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    // Pencere sayfa boyuna uzatılır; sabit alt menü görüntünün ortasında kalmaz.
    const width = page.viewportSize()?.width ?? 0;
    const height = await page.evaluate(
      () => document.documentElement.scrollHeight,
    );
    await page.setViewportSize({ width, height });
    await page.screenshot({
      path: `tests/visual/ekranlar/${name}-${project.name}.png`,
      fullPage: true,
    });
  });
}
