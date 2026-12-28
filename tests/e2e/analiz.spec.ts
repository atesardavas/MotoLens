import type { Page } from "@playwright/test";
import sharp from "sharp";

import {
  addMotorcycles,
  admin,
  createAccount,
  deleteAccount,
  expect,
  sampleMotorcycle,
  signIn,
  test,
  type Account,
} from "./fixtures";
import { collectProblems, expectSoundLayout } from "./layout";

const startButton = (page: Page) =>
  page.getByRole("button", { name: "Analizi başlat" });
const heading = (page: Page, name: string) =>
  page.getByRole("heading", { level: 1, name });

/** Model adı sahte sağlayıcının davranışını seçen, tek fotoğraflı taslak */
async function openDraft(page: Page, account: Account, mode = "") {
  const [motorcycleId] = await addMotorcycles(account, [
    { ...sampleMotorcycle, model: `N250 ${mode}`.trim() },
  ]);
  const { data } = await admin
    .from("analyses")
    .insert({ owner_id: account.id, motorcycle_id: motorcycleId })
    .select("id")
    .single()
    .throwOnError();
  const path = `/analizler/${data.id}`;
  await signIn(page, account, `/giris?next=${encodeURIComponent(path)}`);
  await expect(heading(page, "Fotoğraf ekle")).toBeVisible();
  await page.locator("input[type=file]").setInputFiles({
    name: "foto.jpg",
    mimeType: "image/jpeg",
    buffer: await sharp({
      create: { width: 800, height: 600, channels: 3, background: "#7a8c94" },
    })
      .jpeg()
      .toBuffer(),
  });
  await expect(startButton(page)).toBeEnabled();
  return { id: data.id as string, path };
}

const readStatus = async (id: string) =>
  (
    await admin
      .from("analyses")
      .select("status, error_code, model")
      .eq("id", id)
      .single()
      .throwOnError()
  ).data;

test("analiz başlar, bekleme ekranı 1 saniyede gelir, sonuç kendiliğinden görünür", async ({
  page,
  account,
}) => {
  const problems = collectProblems(page);
  const { id, path } = await openDraft(page, account, "[mock:yavas]");
  await expect(startButton(page)).toHaveAccessibleDescription(
    "Başlattıktan sonra fotoğraflar değiştirilemez.",
  );

  const response = page.waitForResponse(
    (posted) => posted.request().method() === "POST",
  );
  await startButton(page).click();
  const { responseEnd } = await response.then(async (posted) => {
    await posted.finished();
    return posted.request().timing();
  });
  // AI işi 4 saniye sürer; yanıt onu beklemez.
  expect(responseEnd).toBeLessThan(1_000);
  await expect(page.getByText("Fotoğraflar inceleniyor")).toBeVisible();
  await expect(page.locator("h1")).toBeFocused();
  await expect(page.getByText("En çok 5 dakika içinde")).toBeVisible();
  await expectSoundLayout(page);

  // Kullanıcı ayrılabilir; iş sürer.
  await page.getByRole("link", { name: "Geçmişe git" }).click();
  await expect(page).toHaveURL("/analizler");
  await page.goto(path);

  await expect(
    heading(page, "Örnek Marka N250 [mock:yavas] raporu"),
  ).toBeFocused({ timeout: 15_000 });
  await expect(page.getByText("SAHTE SONUÇ (mock)")).toBeVisible();
  await expectSoundLayout(page);
  expect(await readStatus(id)).toMatchObject({
    status: "completed",
    model: "mock",
  });
  expect(problems).toEqual([]);
});

test("başarısız analiz nedenini yazar ve yeniden denenir", async ({
  page,
  account,
}) => {
  const { id } = await openDraft(page, account, "[mock:hata]");
  await startButton(page).click();
  await expect(heading(page, "Analiz tamamlanamadı")).toBeVisible({
    timeout: 15_000,
  });
  await expect(page.getByText("İnceleme servisine ulaşılamadı.")).toBeVisible();
  await expectSoundLayout(page);

  // Başka analiz sürerken "Tekrar dene" nedenini yazar.
  const [motorcycleId] = await addMotorcycles(account);
  const { data: other } = await admin
    .from("analyses")
    .insert({
      owner_id: account.id,
      motorcycle_id: motorcycleId,
      status: "pending",
    })
    .select("id")
    .single()
    .throwOnError();
  const retry = page.getByRole("button", { name: "Tekrar dene" });
  await retry.click();
  await expect(page.getByText("Başka bir analizin sürüyor")).toBeVisible();
  await expectSoundLayout(page);

  await admin.from("analyses").delete().eq("id", other.id).throwOnError();
  await retry.click();
  await expect(heading(page, "Analiz tamamlanamadı")).toBeHidden();
  await expect(heading(page, "Analiz tamamlanamadı")).toBeVisible({
    timeout: 15_000,
  });
  expect((await readStatus(id)).error_code).toBe("provider_error");
});

test("geçersiz AI yanıtı rapor olarak gösterilmez", async ({
  page,
  account,
}) => {
  const { id } = await openDraft(page, account, "[mock:bozuk]");
  await startButton(page).click();
  await expect(
    page.getByText("İnceleme servisinden geçerli bir sonuç gelmedi."),
  ).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText("Bu rapor ekspertiz değildir")).toHaveCount(0);
  expect(await readStatus(id)).toMatchObject({
    status: "failed",
    error_code: "invalid_output",
  });
});

test("başka sekmede başlatılmış analiz ikinci kez başlamaz", async ({
  page,
  account,
}) => {
  const { id } = await openDraft(page, account);
  await admin
    .from("analyses")
    .update({ status: "pending" })
    .eq("id", id)
    .throwOnError();
  await startButton(page).click();
  await expect(page.getByText("Analiz zaten başlatılmış")).toBeVisible();
  await expect(startButton(page)).toBeFocused();
  await page.reload();
  await expect(heading(page, "Analizin sırada")).toBeVisible();
});

test("bağlantı kesikse başlatma hatası yazılır, taslak durur", async ({
  page,
  account,
  context,
}) => {
  const { id } = await openDraft(page, account);
  await context.setOffline(true);
  await startButton(page).click();
  await expect(page.getByText("Bağlantı kesildi")).toBeVisible();
  await context.setOffline(false);
  expect((await readStatus(id)).status).toBe("draft");
});

test("başkasının analizinin durumu görünmez (T-01)", async ({
  page,
  account,
}) => {
  const other = await createAccount();
  try {
    const [motorcycleId] = await addMotorcycles(other);
    const { data } = await admin
      .from("analyses")
      .insert({
        owner_id: other.id,
        motorcycle_id: motorcycleId,
        status: "pending",
      })
      .select("id")
      .single()
      .throwOnError();
    const api = `/api/analyses/${data.id}/status`;
    expect((await page.request.get(api)).status()).toBe(401);
    await signIn(page, account);
    await expect(page).toHaveURL("/panel");
    expect((await page.request.get(api)).status()).toBe(404);
    expect((await page.goto(`/analizler/${data.id}`))?.status()).toBe(404);
  } finally {
    await deleteAccount(other);
  }
});
