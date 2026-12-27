import type { Page } from "@playwright/test";

import sharp from "sharp";

import {
  addMotorcycles,
  addReport,
  admin,
  expect,
  sampleMotorcycle,
  sampleReport,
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

async function saveFullPage(page: Page, file: string) {
  // Pencere sayfa boyuna uzatılır; sabit alt menü görüntünün ortasında kalmaz.
  const width = page.viewportSize()?.width ?? 0;
  const height = await page.evaluate(
    () => document.documentElement.scrollHeight,
  );
  await page.setViewportSize({ width, height });
  await page.screenshot({
    path: `tests/visual/ekranlar/${file}.png`,
    fullPage: true,
  });
}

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
  await saveFullPage(page, `${name}-${project}`);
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

/** Kayıtlı rapor; fotoğraflar uydurma renkli görsellerdir. */
for (const [name, result, photoCount] of [
  ["rapor", sampleReport, 4],
  [
    "rapor-yetersiz",
    {
      ...sampleReport,
      summary:
        "Fotoğraflar karanlık ve uzaktan çekilmiş. Motosikletin durumu hakkında bir şey söylemek mümkün değil.",
      overall_risk: "insufficient_evidence",
      evidence_quality: "poor",
      findings: [],
    },
    2,
  ],
] as const) {
  anonymousTest(name, async ({ page, account }, { project }) => {
    const { path } = await addReport(account, result, photoCount);
    await signIn(page, account);
    await expect(page).toHaveURL("/panel");
    await capture(page, { name, path }, project.name);
  });
}

/** Fotoğraf yerine geçen uydurma renkli görseller; biri bozuktur. */
anonymousTest("fotograf-ekle", async ({ page, account }, { project }) => {
  const [motorcycleId] = await addMotorcycles(account, [motorcycles[2]]);
  const { data } = await admin
    .from("analyses")
    .insert({ owner_id: account.id, motorcycle_id: motorcycleId })
    .select("id")
    .single()
    .throwOnError();
  await signIn(page, account);
  await expect(page).toHaveURL("/panel");
  const path = `/analizler/${data.id}`;
  await capture(page, { name: "fotograf-ekle-bos", path }, project.name);

  const files = await Promise.all(
    ["#5b7f8a", "#a9743f", "#6f8f62"].map(async (background, index) => ({
      name: `ornek-${index + 1}.jpg`,
      mimeType: "image/jpeg",
      buffer: await sharp({
        create: { width: 1200, height: 900, channels: 3, background },
      })
        .jpeg()
        .toBuffer(),
    })),
  );
  const picker = page.locator("input[type=file]");
  await picker.setInputFiles(files);
  await expect(page.getByText("Fotoğrafların (3/6)")).toBeVisible();
  await picker.setInputFiles([
    { name: "bozuk.jpg", mimeType: "image/jpeg", buffer: Buffer.from("x") },
    { name: "video.mp4", mimeType: "video/mp4", buffer: Buffer.from("x") },
  ]);
  await expect(page.getByText("Fotoğraf açılamadı")).toBeVisible();
  await saveFullPage(page, `fotograf-ekle-${project.name}`);
});
