import { expect, test, type Page } from "@playwright/test";
import sharp from "sharp";

const email = process.env.CANLI_EPOSTA;
const password = process.env.CANLI_SIFRE;
const MAX_LCP_MS = 2_500; // docs/PERFORMANS_VE_UX_HEDEFLERI.md

const isHttps = (baseURL: string | undefined) =>
  baseURL?.startsWith("https://") ?? false;

// Test başarısız olunca Playwright ekrandaki metni ve alan değerlerini dosyaya yazar.
// Boş sayfaya geçilir; e-posta veya şifre dosyaya düşmez.
test.afterEach(({ page }) => page.goto("about:blank"));

/**
 * Hata metni bilerek sabittir: Playwright'ın kendi hatası, yazılan değeri ve sayfanın
 * metnini içerebilir.
 */
async function signIn(page: Page) {
  try {
    await page.goto("/giris", { waitUntil: "networkidle" });
    await page.getByLabel("E-posta").fill(email!);
    await page.getByLabel("Şifre", { exact: true }).fill(password!);
    await page.getByRole("button", { name: "Giriş yap", exact: true }).click();
    await page.waitForURL("/panel", { timeout: 20_000 });
  } catch {
    await page.goto("about:blank");
    throw new Error(
      "Giriş yapılamadı: hesabı ve yayındaki ayarları kontrol et.",
    );
  }
}

test("HTTPS, güvenlik başlıkları ve manifest", async ({ request, baseURL }) => {
  if (isHttps(baseURL)) {
    const plain = await request.get(baseURL!.replace("https:", "http:"), {
      maxRedirects: 0,
    });
    expect(plain.status()).toBe(308);
    expect(plain.headers().location).toMatch(/^https:/);
  }
  const page = await request.get("/");
  expect(page.status()).toBe(200);
  const headers = page.headers();
  expect(headers["strict-transport-security"]).toContain("max-age=");
  expect(headers["content-security-policy"]).toContain("'strict-dynamic'");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  const manifest = await request.get("/manifest.webmanifest");
  expect(await manifest.json()).toMatchObject({ name: "Motolens" });
});

test("oturumsuz istek kişisel veriye ulaşamaz", async ({ request }) => {
  for (const path of ["/panel", "/analizler", "/motosikletler", "/profil"]) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status(), path).toBe(307);
    expect(response.headers().location, path).toContain("/giris");
  }
  const id = "00000000-0000-4000-8000-000000000000";
  const status = await request.get(`/api/analyses/${id}/status`);
  expect(status.status()).toBe(401);
  expect(status.headers()["cache-control"]).toContain("no-store");
});

/** Sayfayı 3 kez açar; ana içeriğin görünme süresini (LCP) yazar ve denetler. */
async function measureLcp(page: Page, path: string) {
  const results: number[] = [];
  for (let run = 0; run < 3; run++) {
    await page.goto(path, { waitUntil: "networkidle" });
    results.push(
      await page.evaluate(
        () =>
          new Promise<number>((resolve) => {
            new PerformanceObserver((list) =>
              resolve(list.getEntries().at(-1)?.startTime ?? Infinity),
            ).observe({ type: "largest-contentful-paint", buffered: true });
          }),
      ),
    );
  }
  console.log(`LCP ${path}: ${results.map(Math.round).join(" · ")} ms`);
  for (const value of results) {
    expect.soft(value, `${path} LCP (ms)`).toBeLessThanOrEqual(MAX_LCP_MS);
  }
}

test("herkese açık sayfaların hızı", async ({ page }) => {
  for (const path of ["/", "/giris"]) await measureLcp(page, path);
});

/** Kendi eklediği kaydı siler; hesaptaki diğer kayıtlara dokunmaz. */
test("oturumlu akış: motosiklet, fotoğraf, analiz, rapor, silme, çıkış", async ({
  page,
}) => {
  test.skip(!email || !password, "CANLI_EPOSTA ve CANLI_SIFRE verilmedi");
  test.setTimeout(240_000);
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  const model = `Deneme ${Date.now()}`;

  await signIn(page);
  const panel = await page.request.get("/panel");
  expect(panel.headers()["cache-control"]).toContain("no-store");
  for (const path of ["/panel", "/analizler", "/motosikletler", "/profil"]) {
    await measureLcp(page, path);
  }

  await page.goto("/motosikletler/yeni", { waitUntil: "networkidle" });
  await page.getByLabel("Motosiklet", { exact: true }).check();
  await page.getByLabel("Marka", { exact: true }).fill("Canlı");
  await page.getByLabel("Model", { exact: true }).fill(model);
  await page.getByLabel("Model yılı", { exact: true }).fill("2019");
  await button("Kaydet").click();
  await expect(
    page.getByRole("heading", { level: 1, name: `Canlı ${model}` }),
  ).toBeVisible();
  const motorcyclePath = new URL(page.url()).pathname;

  try {
    await page.goto(
      `/analizler/yeni?motosiklet=${motorcyclePath.split("/").at(-1)}`,
      { waitUntil: "networkidle" },
    );
    await button("Devam et").click();
    await expect(
      page.getByRole("heading", { level: 1, name: "Fotoğraf ekle" }),
    ).toBeVisible();
    // Uydurma, düz renkli görsel: gerçek fotoğraf gönderilmez.
    await page.locator("input[type=file]").setInputFiles({
      name: "deneme.jpg",
      mimeType: "image/jpeg",
      buffer: await sharp({
        create: { width: 800, height: 600, channels: 3, background: "#7a8c94" },
      })
        .jpeg()
        .toBuffer(),
    });
    await expect(button("Analizi başlat")).toBeEnabled({ timeout: 30_000 });
    await button("Analizi başlat").click();
    await expect(page.getByText("Bu rapor ekspertiz değildir")).toBeVisible({
      timeout: 120_000,
    });
    const image = page.locator("main img").first();
    await image.scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        image.evaluate((element) => (element as HTMLImageElement).naturalWidth),
      )
      .toBeGreaterThan(0);
  } finally {
    await page.goto(motorcyclePath, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Motosikleti sil" }).click();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Motosikleti sil" })
      .click();
    await expect(page).toHaveURL(/\/motosikletler\?bildirim=silindi/);
  }
  await page.goto(motorcyclePath);
  await expect(page.getByText(`Canlı ${model}`)).toHaveCount(0);

  await button("Çıkış yap").first().click();
  await expect(page).toHaveURL(/\/giris/);
});
