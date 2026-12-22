import type { Page } from "@playwright/test";

import {
  addMotorcycles,
  expect,
  sampleMotorcycle,
  signedInTest,
  signIn,
  test as anonymousTest,
} from "../e2e/fixtures";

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
  { name: "motosiklet-ekle", path: "/motosikletler/yeni" },
  { name: "profil", path: "/profil" },
];

/** Uydurma kayıtlar; gerçek marka, ilan veya kişi içermez. */
const motorcycles = [
  {
    vehicle_type: "scooter",
    make: "Örnek Elektrikli",
    model: "E1",
    model_year: 2024,
  },
  {
    ...sampleMotorcycle,
    vehicle_type: "scooter",
    make: "Örnek Scooter",
    model: "S125",
    model_year: 2021,
    mileage_km: 12500,
    asking_price: 92000,
  },
  {
    ...sampleMotorcycle,
    engine_type: "petrol",
    listing_url: "https://ilan.example.com/n250",
    notes:
      "Satıcı tek kullanıcı olduğunu söylüyor.\nSorulacak: zincir ne zaman değişti, servis kayıtları var mı?",
  },
];

const motorcycleScreens = [
  { name: "motosikletler", path: () => "/motosikletler" },
  { name: "motosiklet", path: (id: string) => `/motosikletler/${id}` },
  {
    name: "motosiklet-duzenle",
    path: (id: string) => `/motosikletler/${id}/duzenle`,
  },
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
  // Ekran boyuna bağlı yükseklik (min-h-svh) pencereyle birlikte uzamasın.
  await page.locator("main").evaluate((main) => {
    main.style.minHeight = getComputedStyle(main).minHeight;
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

for (const { name, path } of motorcycleScreens) {
  anonymousTest(name, async ({ page, account }, { project }) => {
    const ids = await addMotorcycles(account, motorcycles);
    await signIn(page, account);
    await expect(page).toHaveURL("/panel");
    await capture(page, { name, path: path(ids[2]) }, project.name);
  });
}
anonymousTest("motosikletler-bos", async ({ page, account }, { project }) => {
  await signIn(page, account);
  await expect(page).toHaveURL("/panel");
  const screen = { name: "motosikletler-bos", path: "/motosikletler" };
  await capture(page, screen, project.name);
});
