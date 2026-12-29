import type { Page } from "@playwright/test";

import sharp from "sharp";

import {
  addMotorcycles,
  addReport,
  admin,
  createAccount,
  deleteAccount,
  expect,
  sampleMotorcycle,
  sampleReport,
  signedInTest,
  signIn,
  test as anonymousTest,
  type Account,
} from "../e2e/fixtures";

const publicScreens = [
  { name: "ana-sayfa", path: "/" },
  { name: "ornek-rapor", path: "/ornek-rapor" },
  { name: "rehber", path: "/rehber" },
  { name: "hakkinda", path: "/hakkinda" },
  { name: "gizlilik", path: "/gizlilik" },
  { name: "giris", path: "/giris" },
  { name: "kayit", path: "/kayit" },
  { name: "kayit-gonderildi", path: "/kayit?durum=gonderildi" },
  { name: "sifremi-unuttum", path: "/sifremi-unuttum" },
];

const signedInScreens = [
  { name: "yeni-analiz", path: "/analizler/yeni" },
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

anonymousTest("karsilastirma", async ({ page, account }, { project }) => {
  const first = await addReport(account, sampleReport, 4);
  const second = await addReport(
    account,
    {
      ...sampleReport,
      overall_risk: "insufficient_evidence",
      evidence_quality: "poor",
      findings: [],
      not_assessable: ["Sağ taraf ve egzoz"],
    },
    2,
    motorcycles[0],
  );
  await signIn(page, account);
  await expect(page).toHaveURL("/panel");
  const path = `/analizler/karsilastir?ilk=${first.id}`;
  await capture(
    page,
    { name: "karsilastirma", path: `${path}&ikinci=${second.id}` },
    project.name,
  );
  if (project.name.endsWith("karanlik")) return;
  await page.setViewportSize({ width: Number(project.name), height: 800 });
  await capture(page, { name: "karsilastirma-secim", path }, project.name);
});

/** Her durumdan bir kayıt; en üstteki rapor önizlemelidir. */
async function addHistory(account: Account) {
  const ids = await addMotorcycles(account, [
    sampleMotorcycle,
    motorcycles[1],
    { ...sampleMotorcycle, model: "N125" },
    motorcycles[0],
  ]);
  const { data } = await admin
    .from("analyses")
    .insert(
      [
        { status: "draft", error_code: null },
        { status: "failed", error_code: "timeout" },
        { status: "failed", error_code: "deleting" },
        { status: "processing", error_code: null },
      ].map((fields, index) => ({
        ...fields,
        owner_id: account.id,
        motorcycle_id: ids[index],
        created_at: `2026-12-2${index + 1}T09:00:00Z`,
      })),
    )
    .select("id")
    .throwOnError();
  await addReport(account);
  const [, failed, , running] = data.map(({ id }) => id as string);
  return { failed, running };
}

anonymousTest("panel", async ({ page, account }, { project }) => {
  const { failed, running } = await addHistory(account);
  await signIn(page, account);
  await expect(page).toHaveURL("/panel");
  await capture(page, { name: "panel", path: "/panel" }, project.name);
  if (project.name.endsWith("karanlik")) return;
  for (const [name, path] of [
    ["analizler", "/analizler"],
    ["analiz-durumu", `/analizler/${running}`],
    ["analiz-hatasi", `/analizler/${failed}`],
  ]) {
    await page.setViewportSize({ width: Number(project.name), height: 800 });
    await capture(page, { name, path }, project.name);
  }
});

anonymousTest("panel-bos", async ({ page, account }, { project }) => {
  await signIn(page, account);
  await expect(page).toHaveURL("/panel");
  await capture(page, { name: "panel-bos", path: "/panel" }, project.name);
});

/** Pencereler ekran boyunda görüntülenir; arkadaki sayfa karartılıdır. */
anonymousTest("silme-onayi", async ({ page, account }, { project }) => {
  const { path } = await addReport(account);
  await signIn(page, account);
  await expect(page).toHaveURL("/panel");
  for (const [name, target, trigger] of [
    ["analiz-sil", path, "Analizi sil"],
    ["hesap-sil", "/profil", "Hesabı sil"],
  ]) {
    await page.goto(target, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.getByRole("button", { name: trigger }).click();
    await page.getByRole("dialog").screenshot({
      path: `tests/visual/ekranlar/${name}-${project.name}.png`,
    });
  }
});

/**
 * Panel bütün hesapları gösterir. Başka testlerin satırları kaldırılır, sayılar ve
 * adresler sabit yazılır; görüntü her çalıştırmada aynı kalsın.
 */
anonymousTest("yonetim", async ({ page, account }, { project }) => {
  const others = await Promise.all([createAccount(), createAccount()]);
  const [closed, open] = others;
  await admin.auth.admin.updateUserById(account.id, {
    app_metadata: { role: "admin" },
  });
  await admin.auth.admin.updateUserById(closed.id, { ban_duration: "1h" });
  await addReport(open, undefined, 1);
  await signIn(page, account);
  await expect(page).toHaveURL("/panel");

  await page.goto("/yonetim", { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.locator("main dd").evaluateAll((elements) => {
    const samples = ["12", "19", "31", "4", "0", "1", "23", "3"];
    elements.forEach((element, index) => {
      element.textContent = samples[index];
    });
  });
  await saveFullPage(page, `yonetim-${project.name}`);

  await page.setViewportSize({ width: Number(project.name), height: 800 });
  await page.goto("/yonetim/kullanicilar", { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.locator("main li").evaluateAll(
    (rows, emails) => {
      for (const row of rows) {
        const index = emails.findIndex((email) =>
          row.textContent.includes(email),
        );
        if (index < 0) {
          row.remove();
          continue;
        }
        const email = row.querySelector("p");
        if (email) email.textContent = `ad${index + 1}@ornek.com`;
        for (const value of row.querySelectorAll("dd")) {
          if (/\d{4}$/.test(value.textContent)) {
            value.textContent = "29 Aralık 2026";
          }
        }
      }
    },
    [account, ...others].map(({ email }) => email),
  );
  await page
    .locator("nav[aria-label='Liste sayfaları']")
    .evaluateAll((navs) => navs.forEach((nav) => nav.remove()));
  await saveFullPage(page, `yonetim-kullanicilar-${project.name}`);

  await page
    .getByRole("button", { name: `Hesabı kapat ${open.email}` })
    .click();
  const dialog = page.getByRole("dialog");
  await dialog.locator("strong").evaluate((element) => {
    element.textContent = "ad3@ornek.com";
  });
  await dialog.screenshot({
    path: `tests/visual/ekranlar/hesap-kapat-${project.name}.png`,
  });
  await Promise.all(others.map(deleteAccount));
});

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
