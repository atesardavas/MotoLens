import { randomUUID } from "node:crypto";

import type { Page } from "@playwright/test";

import {
  addMotorcycles,
  addReport,
  admin,
  createAccount,
  deleteAccount,
  expect,
  sampleMotorcycle,
  sampleReport,
  signIn,
  test,
  type Account,
} from "./fixtures";
import { collectProblems, expectSoundLayout } from "./layout";

const PATH = "/analizler/karsilastir";
const heading = (page: Page, name: string) =>
  page.getByRole("heading", { level: 1, name });
const comparison = (first: string, second: string) =>
  `${PATH}?ilk=${first}&ikinci=${second}`;

async function open(page: Page, account: Account, path = PATH) {
  await signIn(page, account, `/giris?next=${encodeURIComponent(path)}`);
  await expect(page).toHaveURL(path);
}

/** Bilgileri eksik ve fotoğrafı yetersiz ikinci motosiklet */
const addWeakReport = (account: Account) =>
  addReport(
    account,
    {
      ...sampleReport,
      overall_risk: "low",
      evidence_quality: "poor",
      findings: [],
      not_assessable: ["Sağ taraf"],
    },
    1,
    {
      vehicle_type: "scooter",
      make: "Uzunadlıörnekmarka",
      model: "Şehiriçi 125",
      model_year: 2021,
    },
  );

test("iki motosiklet seçilir ve sınırlarıyla yan yana gösterilir", async ({
  page,
  account,
}) => {
  const problems = collectProblems(page);
  const first = await addReport(account);
  const second = await addWeakReport(account);
  await open(page, account, "/analizler");
  await page.getByRole("link", { name: "Karşılaştır" }).click();
  await expect(heading(page, "Motosikletleri karşılaştır")).toBeFocused();
  await expectSoundLayout(page);

  await page.getByRole("link", { name: /^Bunu seç.*Örnek Marka N250/ }).click();
  await expect(heading(page, "İkinci motosikleti seç")).toBeFocused();
  await expect(
    page.getByText("Birinci motosiklet", { exact: true }),
  ).toHaveCount(1);
  await expect(
    page.getByRole("link", { name: /^Bununla karşılaştır/ }),
  ).toHaveCount(1);
  await expectSoundLayout(page);

  await page.getByRole("link", { name: /^Bununla karşılaştır/ }).click();
  await expect(page).toHaveURL(comparison(first.id, second.id));
  await expect(heading(page, "Karşılaştırma")).toBeFocused();
  await expect(
    page.getByText("Bu karşılaştırma ekspertiz değildir"),
  ).toBeVisible();
  for (const text of [
    "Birinde kanıt yetersiz.",
    "Fotoğraf sayısı farklı: 3 ve 1.",
    "Kanıt kalitesi farklı.",
  ]) {
    await expect(page.getByText(text)).toBeVisible();
  }
  const table = page.getByRole("table");
  await expect(table.getByRole("columnheader")).toHaveCount(2);
  const row = (title: string) =>
    table
      .getByRole("rowgroup")
      .filter({ has: page.getByRole("rowheader", { name: title }) })
      .getByRole("cell");
  await expect(row("Genel risk")).toContainText([
    "Orta risk",
    "Yetersiz kanıtDüşük risk demek değildir.",
  ]);
  await expect(row("Kilometre")).toHaveText(["24.500 km", "Bilinmiyor"]);
  await expect(row("İstenen fiyat")).toHaveText(["185.000 ₺", "Bilinmiyor"]);
  await expect(row("Fotoğrafta görülenler").first()).toContainText(
    "Orta önemFotoğraftan: oldukça emin",
  );
  await expectSoundLayout(page);
  // Kaydırınca motosiklet adları üstte görünür kalır.
  await row("Kilometre").first().scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, 200));
  for (const name of ["Örnek Marka N250", "Uzunadlıörnekmarka Şehiriçi 125"]) {
    const header = table.getByRole("columnheader", { name });
    await expect(header).toBeInViewport({ ratio: 1 });
    expect((await header.boundingBox())?.y).toBeCloseTo(0, 0);
  }

  await page.goBack();
  await expect(heading(page, "İkinci motosikleti seç")).toBeVisible();
  await page.goBack();
  await expect(heading(page, "Motosikletleri karşılaştır")).toBeVisible();
  expect(problems).toEqual([]);
});

test("başkasının, olmayan ve bozuk kimlik aynı 404'ü verir (T-01)", async ({
  page,
  account,
}) => {
  const other = await createAccount();
  try {
    const own = await addReport(account);
    const foreign = await addReport(other);
    await open(page, account);
    for (const path of [
      comparison(own.id, foreign.id),
      comparison(foreign.id, own.id),
      comparison(own.id, randomUUID()),
      comparison(own.id, "bozuk"),
      `${PATH}?ilk=${foreign.id}`,
      `${PATH}?ilk=${randomUUID()}`,
    ]) {
      expect.soft((await page.goto(path))?.status(), path).toBe(404);
      await expect(heading(page, "Analiz bulunamadı")).toBeVisible();
    }
    await expectSoundLayout(page);
  } finally {
    await deleteAccount(other);
  }
});

test("oturumsuz ziyaretçi girişe gider, seçimi kaybolmaz", async ({ page }) => {
  const path = comparison(randomUUID(), randomUUID());
  await page.goto(path);
  await expect(page).toHaveURL(/\/giris\?/);
  expect(new URL(page.url()).searchParams.get("next")).toBe(path);
});

test("ikinci rapor yoksa ne yapılacağı yazar", async ({ page, account }) => {
  await open(page, account);
  await expect(
    page.getByText("Henüz raporu hazır motosikletin yok."),
  ).toBeVisible();
  const { id } = await addReport(account);
  for (const path of [PATH, `${PATH}?ilk=${id}`]) {
    await page.goto(path);
    await expect(
      page.getByText("yalnızca Örnek Marka N250 için rapor var"),
    ).toBeVisible();
    await expect(
      page.getByRole("main").getByRole("link", { name: "Yeni analiz başlat" }),
    ).toBeVisible();
    await expectSoundLayout(page);
  }
});

test("okunamayan rapor listede nedenini yazar ve seçilemez", async ({
  page,
  account,
}) => {
  await addReport(account);
  await addReport(account, { ...sampleReport, overall_risk: "yok" }, 1, {
    ...sampleMotorcycle,
    model: "Bozuk",
  });
  await open(page, account);
  const broken = page.getByRole("listitem").filter({ hasText: "Bozuk" });
  await expect(broken).toContainText("Rapor okunamıyor");
  await expect(broken.getByRole("link")).toHaveCount(0);
  await expect(page.getByRole("link", { name: /^Bunu seç/ })).toHaveCount(1);
  await expectSoundLayout(page);
});

test("taslak ve bozuk rapor karşılaştırılmaz; aynı motosiklet iki kez seçilmez", async ({
  page,
  account,
}) => {
  const { id, motorcycleId } = await addReport(account);
  const broken = await addReport(
    account,
    { ...sampleReport, summary: "<b>bozuk</b>" },
    1,
    { ...sampleMotorcycle, model: "Bozuk" },
  );
  const [bare] = await addMotorcycles(account);
  const { data } = await admin
    .from("analyses")
    .insert([
      { owner_id: account.id, motorcycle_id: bare },
      { owner_id: account.id, motorcycle_id: motorcycleId },
    ])
    .select("id")
    .throwOnError();
  const [draft, sameMotorcycle] = data.map((row) => row.id as string);

  await open(page, account);
  for (const path of [
    comparison(id, broken.id),
    comparison(draft, id),
    `${PATH}?ilk=${draft}`,
  ]) {
    await page.goto(path);
    await expect(page.getByText("Bu analiz karşılaştırılamıyor")).toBeVisible();
    await expect(page.getByRole("table")).toHaveCount(0);
    await expectSoundLayout(page);
  }
  for (const second of [id, sameMotorcycle]) {
    await page.goto(comparison(id, second));
    await expect(page).toHaveURL(`${PATH}?ilk=${id}`);
    await expect(heading(page, "İkinci motosikleti seç")).toBeVisible();
  }
});

test.describe("JavaScript kapalıyken", () => {
  test("seçim ve karşılaştırma çalışır", async ({ browser, page, account }) => {
    await addReport(account);
    await addWeakReport(account);
    await open(page, account);
    const context = await browser.newContext({
      javaScriptEnabled: false,
      storageState: await page.context().storageState(),
      baseURL: new URL(page.url()).origin,
    });
    const plain = await context.newPage();
    await plain.goto(PATH);
    await plain
      .getByRole("link", { name: /^Bunu seç/ })
      .first()
      .click();
    await plain.getByRole("link", { name: /^Bununla karşılaştır/ }).click();
    await expect(plain.getByRole("table")).toBeVisible();
    await context.close();
  });
});
