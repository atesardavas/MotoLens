import type { Page } from "@playwright/test";

import {
  addReport,
  admin,
  createAccount,
  deleteAccount,
  expect,
  FULL_WIDTH,
  sampleReport,
  signIn,
  test,
  type Account,
} from "./fixtures";
import { collectProblems, expectSoundLayout } from "./layout";

const REPORT_TITLE = "Örnek Marka N250 raporu";

async function open(page: Page, account: Account, path: string) {
  await signIn(page, account, `/giris?next=${encodeURIComponent(path)}`);
  await expect(page).toHaveURL(path);
}

test("rapor: sonuç, sınırlar ve kontrol listesi görünür, yanıt saklanmaz", async ({
  page,
  account,
}) => {
  const problems = collectProblems(page);
  const { path } = await addReport(account);
  await open(page, account, path);

  await expect(
    page.getByRole("heading", { level: 1, name: REPORT_TITLE }),
  ).toBeVisible();
  await expect(page.getByText("Bu rapor ekspertiz değildir")).toBeVisible();
  const summary = page.getByRole("region", { name: "Genel sonuç" });
  await expect(summary.getByText("Orta risk")).toBeVisible();
  await expect(summary.getByText("Sınırlı: bazı bölgeler")).toBeVisible();

  // Önemli olan önce gelir; önem ve güven ayrı yazılır.
  const [first, second] = await page.getByRole("article").all();
  await expect(first).toContainText("Zincir ve arka dişli");
  await expect(first).toContainText("Orta önem");
  await expect(first).toContainText("Oldukça emin");
  await expect(second).toContainText("Düşük önem");

  for (const topic of sampleReport.not_assessable) {
    await expect(page.getByText(topic, { exact: true })).toBeVisible();
  }
  await page.getByText("Bu etiketler ne demek?").click();
  await expect(page.getByText("Kanıt kalitesi").last()).toBeVisible();
  await expectSoundLayout(page);
  await page.getByRole("link", { name: "Kontrol listesine git" }).click();
  await expect(
    page.getByRole("heading", { name: "Almadan önce kontrol ettir" }),
  ).toBeInViewport();

  const response = await page.reload();
  expect(response?.headers()["cache-control"]).toContain("no-store");
  expect(problems).toEqual([]);
});

test("bulgudan doğru fotoğrafa, fotoğraftan bulguya klavyeyle gidilir", async ({
  page,
  account,
}) => {
  const { path, photos } = await addReport(account);
  await open(page, account, path);

  const finding = page
    .getByRole("article")
    .filter({ hasText: "Zincir ve arka dişli" });
  const link = finding.getByRole("link", { name: "Fotoğraf 2" });
  await expect(link.locator("img")).toHaveAttribute(
    "src",
    new RegExp(photos[1].previewPath),
  );
  await link.focus();
  await page.keyboard.press("Enter");

  const tile = page.locator("#fotograf-2");
  await expect(tile).toBeFocused();
  await expect(tile).toBeInViewport();
  await expect(tile.locator("img")).toHaveAttribute(
    "src",
    new RegExp(photos[1].previewPath),
  );

  await page.keyboard.press("Tab");
  await expect(
    tile.getByRole("link", { name: "Fotoğraf 2 büyüt" }),
  ).toBeFocused();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(finding).toBeFocused();
  await expect(finding).toBeInViewport();
});

// Denetim bulgusu: fotoğraf sütunu ekrandan uzunken son fotoğraf görünmüyordu.
for (const viewport of [
  { width: 1024, height: 700 },
  { width: 1280, height: 800 },
  { width: 1366, height: 650 },
]) {
  test(`${viewport.width}×${viewport.height}: 12 bulgu ve 6 fotoğrafta gidilen fotoğraf tam görünür`, async ({
    page,
    account,
    isMobile,
  }) => {
    test.skip(isMobile, "Yalnızca iki sütunlu geniş ekran");
    await page.setViewportSize(viewport);
    const { path } = await addReport(
      account,
      {
        ...sampleReport,
        findings: [5, 5, 0, 0, 0, 0, 0, 2, 2, 2, 2, 2].map((photo_index) => ({
          ...sampleReport.findings[0],
          photo_index,
        })),
      },
      6,
    );
    await open(page, account, path);

    const finding = page.locator("#bulgu-1");
    await finding.getByRole("link", { name: "Fotoğraf 6" }).focus();
    await page.keyboard.press("Enter");
    const tile = page.locator("#fotograf-6");
    await expect(tile).toBeFocused();
    await expect(tile.locator("img")).toBeInViewport({ ratio: 1 });
    await expect(tile.getByText("Fotoğraf 6")).toBeInViewport({ ratio: 1 });

    await page.keyboard.press("Tab"); // Büyüt
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await expect(finding).toBeFocused();
    await expect(
      finding.getByRole("heading", { name: "Sağ yan grenaj" }),
    ).toBeInViewport({ ratio: 1 });
  });
}

test("tam boy fotoğraf yalnızca istenince iner; Esc ile kapanır", async ({
  page,
  account,
}) => {
  const problems = collectProblems(page);
  const { id, path, photos } = await addReport(account);
  const fullUrl = `/api/analyses/${id}/images/${photos[1].id}`;
  const fullRequests: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/api/analyses/")) {
      fullRequests.push(new URL(request.url()).pathname);
    }
  });
  await open(page, account, path);
  await page.waitForLoadState("networkidle");
  expect(fullRequests).toEqual([]);

  const trigger = page.getByRole("link", { name: "Fotoğraf 2 büyüt" });
  await trigger.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Fotoğraf 2" });
  await expect(dialog.getByRole("button", { name: "Kapat" })).toBeFocused();
  await expect
    .poll(() =>
      dialog
        .getByRole("img")
        .evaluate((image: HTMLImageElement) => image.naturalWidth),
    )
    .toBe(FULL_WIDTH);
  expect(new Set(fullRequests)).toEqual(new Set([fullUrl]));
  await expectSoundLayout(page);

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  expect(problems).toEqual([]);
});

test("açılamayan önizleme ve büyütme nedenini yazar", async ({
  page,
  account,
  context,
}) => {
  const { path, photos } = await addReport(account);
  await admin.storage.from("analysis-images").remove([photos[2].previewPath]);
  await open(page, account, path);
  const tile = page.locator("#fotograf-3");
  await tile.scrollIntoViewIfNeeded();
  await expect(tile).toContainText("Önizleme açılamadı. Sayfayı yenile.");
  await expectSoundLayout(page);

  await context.setOffline(true);
  await page.getByRole("link", { name: "Fotoğraf 1 büyüt" }).click();
  await expect(page.getByText("Fotoğraf büyütülemedi")).toBeVisible();
  await expect(
    page.getByRole("heading", { level: 1, name: REPORT_TITLE }),
  ).toBeVisible();
});

test("yetersiz kanıt ve motosiklet görünmeyen sonuç güvenli gibi durmaz", async ({
  page,
  account,
}) => {
  const { path } = await addReport(account, {
    ...sampleReport,
    motorcycle_visible: false,
    overall_risk: "insufficient_evidence",
    evidence_quality: "poor",
    findings: [],
  });
  await open(page, account, path);
  const summary = page.getByRole("region", { name: "Genel sonuç" });
  await expect(summary.getByText("Yetersiz kanıt")).toBeVisible();
  await expect(
    summary.getByText("motosiklet veya scooter seçilemedi"),
  ).toBeVisible();
  await expect(
    summary.getByText("Bu, riskin düşük olduğu anlamına gelmez."),
  ).toBeVisible();
  await expect(page.getByText("Motorun iç mekanik durumu")).toBeVisible();
  await expectSoundLayout(page);
});

test("en uzun metinler ve 12 bulgu ekranı taşırmaz", async ({
  page,
  account,
}) => {
  const { path } = await addReport(account, {
    ...sampleReport,
    summary: "a".repeat(1000),
    findings: Array.from({ length: 12 }, () => ({
      ...sampleReport.findings[0],
      title: "b".repeat(120),
      location: "c".repeat(120),
      description: "d".repeat(600),
      recommended_check: "e".repeat(400),
    })),
    not_assessable: Array.from({ length: 17 }, (_, index) =>
      `${index}`.padEnd(200, "f"),
    ),
    buyer_checklist: Array(12).fill("g".repeat(300)),
  });
  await open(page, account, path);
  await expect(page.getByRole("article")).toHaveCount(12);
  await expectSoundLayout(page);
});

test("bozuk veya HTML içeren kayıt rapor olarak gösterilmez (T-08)", async ({
  page,
  account,
}) => {
  const attack = "<img src=x onerror=\"document.title='ele-gecti'\">";
  for (const result of [
    { summary: "yarım" },
    { ...sampleReport, summary: attack },
  ]) {
    const { path } = await addReport(account, result, 1);
    if (page.url() === "about:blank") await open(page, account, path);
    else await page.goto(path);
    await expect(page.getByText("Bu rapor gösterilemiyor")).toBeVisible();
    await expect(page.getByText("Orta risk")).toHaveCount(0);
    await expect(page.locator("img[src=x]")).toHaveCount(0);
    expect(await page.title()).not.toContain("ele-gecti");
    await expect(
      page.getByRole("link", { name: "Yeni analiz başlat" }),
    ).toHaveAttribute("href", /\/analizler\/yeni\?motosiklet=/);
    await expectSoundLayout(page);
  }
});

test("oturumsuz ziyaretçi girişe gider, başkasının raporu 404 verir (T-01)", async ({
  page,
  account,
}) => {
  const other = await createAccount();
  try {
    const { id, path, photos } = await addReport(other);
    const photoApi = `/api/analyses/${id}/images/${photos[0].id}`;
    await page.goto(path);
    await expect(page).toHaveURL(/\/giris\?next=/);
    expect((await page.request.get(photoApi)).status()).toBe(401);

    await signIn(page, account);
    await expect(page).toHaveURL("/panel");
    expect((await page.goto(path))?.status()).toBe(404);
    await expect(page.getByText("Zincir ve arka dişli")).toHaveCount(0);
    expect((await page.request.get(photoApi)).status()).toBe(404);
  } finally {
    await deleteAccount(other);
  }
});
