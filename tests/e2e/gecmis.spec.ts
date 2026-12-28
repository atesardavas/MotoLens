import type { Page } from "@playwright/test";

import {
  addMotorcycles,
  addReport,
  admin,
  createAccount,
  deleteAccount,
  expect,
  listFolders,
  sampleMotorcycle,
  sampleReport,
  signIn,
  test,
  type Account,
} from "./fixtures";
import { collectProblems, expectSoundLayout } from "./layout";

const rows = (page: Page) => page.locator("main ul > li");
const heading = (page: Page, name: string) =>
  page.getByRole("heading", { level: 1, name });

async function open(page: Page, account: Account, path = "/analizler") {
  await signIn(page, account, `/giris?next=${encodeURIComponent(path)}`);
  await expect(page).toHaveURL(path);
}

/** Ayrı motosikletlerde, verilen alanlarla analiz kayıtları; ilki en eskidir. */
async function addAnalyses(
  account: Account,
  fields: Record<string, unknown>[],
): Promise<string[]> {
  const motorcycles = await addMotorcycles(
    account,
    fields.map((_, index) => ({
      ...sampleMotorcycle,
      model: `No ${index + 1}`,
    })),
  );
  const { data } = await admin
    .from("analyses")
    .insert(
      fields.map((field, index) => ({
        owner_id: account.id,
        motorcycle_id: motorcycles[index],
        status: "draft",
        error_code: null,
        created_at: new Date(Date.UTC(2026, 11, 1, index)).toISOString(),
        ...field,
      })),
    )
    .select("id")
    .throwOnError();
  return data.map(({ id }) => id as string);
}

const exists = async (id: string) =>
  (await admin.from("analyses").select("id").eq("id", id).throwOnError()).data
    .length > 0;

test("geçmiş bütün durumları anlaşılır gösterir; panel aynı kayıtları özetler", async ({
  page,
  account,
}) => {
  const problems = collectProblems(page);
  await addAnalyses(account, [
    {},
    { status: "failed", error_code: "timeout" },
    { status: "failed", error_code: "deleting" },
    { status: "processing" },
  ]);
  const report = await addReport(account, {
    ...sampleReport,
    overall_risk: "low",
    evidence_quality: "poor",
  });
  await open(page, account);

  await expect(rows(page)).toHaveCount(5);
  for (const [index, texts] of [
    ["Örnek Marka N250", "Rapor hazır", "Yetersiz kanıt", "Raporu aç"],
    ["No 4", "İnceleniyor", "Durumu gör"],
    ["No 3", "Silme yarım kaldı", "Ayrıntıya bak"],
    ["No 2", "Tamamlanamadı", "Neden ve tekrar dene"],
    ["No 1", "Taslak", "Devam et", "1 Aralık 2026"],
  ].entries()) {
    for (const text of texts) {
      await expect(rows(page).nth(index)).toContainText(text);
    }
  }
  await expect(page.getByText("Düşük risk")).toHaveCount(0);
  // Küçük önizleme iner, tam boy inmez.
  await expect(rows(page).first().locator("img")).toHaveAttribute(
    "src",
    new RegExp(report.photos[0].previewPath),
  );
  await expectSoundLayout(page);

  await page.goto("/panel");
  await expect(page.locator("main section > ul > li")).toHaveCount(5);
  await expect(page.getByRole("button", { name: /^Sil/ })).toHaveCount(0);
  await expectSoundLayout(page);
  await page.getByRole("link", { name: "Raporu aç" }).click();
  await expect(heading(page, "Örnek Marka N250 raporu")).toBeFocused();
  await expect(page.getByRole("region", { name: "Genel sonuç" })).toContainText(
    "Yetersiz kanıt",
  );
  expect(problems).toEqual([]);
});

test("taslağa devam edilir, başarısız analizin nedeni ve tekrar denemesi açılır", async ({
  page,
  account,
}) => {
  await addAnalyses(account, [{}, { status: "failed", error_code: "timeout" }]);
  await open(page, account);
  await page.getByRole("link", { name: /^Neden ve tekrar dene/ }).click();
  await expect(page.getByText("zamanında yanıt vermedi")).toBeVisible();
  await expect(page.getByRole("button", { name: "Tekrar dene" })).toBeVisible();
  await page.goBack();
  await page.getByRole("link", { name: /^Devam et/ }).click();
  await expect(heading(page, "Fotoğraf ekle")).toBeVisible();
});

test("süren analiz bitince liste kendiliğinden yenilenir", async ({
  page,
  account,
}) => {
  const [id] = await addAnalyses(account, [{ status: "processing" }]);
  await open(page, account);
  await expect(rows(page)).toContainText("İnceleniyor");
  await admin
    .from("analyses")
    .update({
      status: "completed",
      completed_at: new Date().toISOString(),
      result: sampleReport,
    })
    .eq("id", id)
    .throwOnError();
  await expect(rows(page)).toContainText("Orta risk", { timeout: 15_000 });
});

test("listeden silme: onay neyin silineceğini yazar, focus başlığa geçer", async ({
  page,
  account,
}) => {
  const problems = collectProblems(page);
  const { id } = await addReport(account);
  const [draft, last] = await addAnalyses(account, [{}, {}]);
  await open(page, account);

  const trigger = page.getByRole("button", {
    name: "Sil Örnek Marka N250 analizi",
  });
  await trigger.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("button", { name: "Vazgeç" })).toBeFocused();
  await expect(dialog).toContainText(
    "analizi, raporu ve bütün fotoğrafları kalıcı olarak silinir",
  );
  await expectSoundLayout(page);
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  expect(await exists(id)).toBe(true);

  await trigger.click();
  await dialog.getByRole("button", { name: "Analizi sil" }).click();
  await expect(page).toHaveURL("/analizler?bildirim=silindi");
  await expect(rows(page)).toHaveCount(2);
  await expect(page.getByText("Analiz ve fotoğrafları silindi")).toBeVisible();
  await expect(heading(page, "Analizler")).toBeFocused();
  expect(await listFolders(account)).toEqual([]);

  // Aynı adrese yönlenen ikinci silmede de focus kaybolmaz.
  await page
    .getByRole("button", { name: "Sil Örnek Marka No 1 taslağı" })
    .click();
  await dialog.getByRole("button", { name: "Taslağı sil" }).click();
  await expect(rows(page)).toHaveCount(1);
  await expect(heading(page, "Analizler")).toBeFocused();
  expect(await exists(draft)).toBe(false);
  expect(await exists(last)).toBe(true);
  await expectSoundLayout(page);
  expect(problems).toEqual([]);
});

test("rapordan silinen analiz yeniden açılamaz", async ({ page, account }) => {
  const { id, path, photos } = await addReport(account);
  await open(page, account, path);
  await page.getByRole("button", { name: "Analizi sil" }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Analizi sil" })
    .click();
  await expect(page.getByText("Geçmişin boş")).toBeVisible();
  await page.goBack();
  await expect(page.getByText("Bu rapor ekspertiz değildir")).toHaveCount(0);

  expect((await page.goto(path))?.status()).toBe(404);
  await expect(heading(page, "Analiz bulunamadı")).toBeVisible();
  await expectSoundLayout(page);
  for (const api of [`images/${photos[0].id}`, "status"]) {
    const response = await page.request.get(`/api/analyses/${id}/${api}`);
    expect(response.status()).toBe(404);
  }
});

test("yarım kalmış silme nedenini yazar, tekrar denetmez, tamamlanır", async ({
  page,
  account,
}) => {
  const [id] = await addAnalyses(account, [
    { status: "failed", error_code: "deleting" },
  ]);
  await open(page, account, `/analizler/${id}`);
  await expect(page.getByText("Silme tamamlanamadı")).toBeVisible();
  await expect(page.getByRole("button", { name: "Tekrar dene" })).toHaveCount(
    0,
  );
  await expectSoundLayout(page);
  await page.getByRole("button", { name: "Analizi sil" }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Analizi sil" })
    .click();
  await expect(page).toHaveURL("/analizler?bildirim=silindi");
  expect(await exists(id)).toBe(false);
});

test("bağlantı kesikken silinmez, hata pencerede yazar", async ({
  page,
  account,
  context,
}) => {
  const [id] = await addAnalyses(account, [{}]);
  await open(page, account);
  await page.getByRole("button", { name: /^Sil/ }).click();
  await context.setOffline(true);
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Taslağı sil" }).click();
  await expect(dialog).toContainText("Bağlantı kesilmiş olabilir");
  await context.setOffline(false);
  expect(await exists(id)).toBe(true);
});

test("liste 20 kayıtta bir sayfalanır; son sayfa boşalınca başa döner", async ({
  page,
  account,
}) => {
  await addAnalyses(
    account,
    Array.from({ length: 21 }, () => ({})),
  );
  await open(page, account);
  await expect(rows(page)).toHaveCount(20);
  await expect(rows(page).first()).toContainText("No 21");
  await page.getByRole("link", { name: "Sonraki" }).click();
  await expect(rows(page)).toHaveCount(1);
  await page.getByRole("button", { name: /^Sil/ }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Taslağı sil" })
    .click();
  await expect(page).toHaveURL("/analizler?bildirim=silindi");
  await expect(rows(page)).toHaveCount(20);
  await expect(page.getByText("Analiz ve fotoğrafları silindi")).toBeVisible();
});

test("başkasının analizi listede yoktur; değiştirilen istek silmez (T-01)", async ({
  page,
  account,
}) => {
  const other = await createAccount();
  try {
    const { id: victimId } = await addReport(other);
    const [ownId] = await addAnalyses(account, [{}]);
    await open(page, account);
    await expect(rows(page)).toHaveCount(1);

    let changed = 0;
    await page.route("**/analizler**", async (route) => {
      const body = route.request().postData();
      if (route.request().method() !== "POST" || !body?.includes(ownId)) {
        return route.fallback();
      }
      changed++;
      await route.continue({ postData: body.replaceAll(ownId, victimId) });
    });
    await page.getByRole("button", { name: /^Sil/ }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("button", { name: "Taslağı sil" }).click();
    await expect(dialog).toContainText("Kayıt bulunamadı");
    expect(changed).toBe(1);
    expect(await exists(victimId)).toBe(true);
    expect(await listFolders(other)).toEqual([victimId]);
  } finally {
    await deleteAccount(other);
  }
});

test("hesap silme: yanlış şifre silmez, doğru şifre her şeyi siler", async ({
  page,
  account,
}) => {
  const problems = collectProblems(page);
  await addReport(account);
  await open(page, account, "/profil");
  const trigger = page.getByRole("button", { name: "Hesabı sil" });
  await trigger.click();
  const dialog = page.getByRole("dialog");
  const password = dialog.getByLabel("Şifren", { exact: true });
  const submit = dialog.getByRole("button", {
    name: "Hesabımı kalıcı olarak sil",
  });

  await submit.click();
  await expect(password).toBeFocused();
  await expect(password).toHaveAccessibleDescription("Şifreni yaz.");

  await password.fill("yanlis-sifre");
  await submit.click();
  await expect(password).toHaveAccessibleDescription(
    "Şifre hatalı. Hiçbir şey silinmedi.",
  );
  await expect(password).toBeFocused();
  await expectSoundLayout(page);
  expect(await listFolders(account)).toHaveLength(1);

  // Kapanan pencerede yazılan şifre ve hata kalmaz.
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect(password).toHaveValue("");
  await expect(password).toHaveAttribute("aria-invalid", "false");

  await password.fill(account.password);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/?bildirim=hesap-silindi");
  await expect(page.getByText("Hesabın silindi")).toBeVisible();
  expect(problems).toEqual([]);

  expect(await listFolders(account)).toEqual([]);
  const { data } = await admin.auth.admin.getUserById(account.id);
  expect(data.user).toBeNull();
  await page.goto("/panel");
  await expect(page).toHaveURL(/\/giris\?next=/);
  await signIn(page, account);
  await expect(page.getByText("E-posta veya şifre hatalı.")).toBeVisible();
});
