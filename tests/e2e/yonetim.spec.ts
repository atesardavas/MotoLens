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
  test as base,
  type Account,
} from "./fixtures";
import { collectProblems, expectSoundLayout } from "./layout";

const USERS_PATH = "/yonetim/kullanicilar";

const setRole = async ({ id }: Account, role: string | null) => {
  const { error } = await admin.auth.admin.updateUserById(id, {
    app_metadata: { role },
  });
  if (error) throw error;
};

const isClosed = async ({ id }: Account) => {
  const { data } = await admin.auth.admin.getUserById(id);
  return Boolean(data.user?.banned_until);
};

const test = base.extend<{ manager: Account }>({
  manager: async ({}, provide) => {
    const manager = await createAccount();
    await setRole(manager, "admin");
    await provide(manager);
    await deleteAccount(manager);
  },
});

async function open(page: Page, account: Account, path: string) {
  await signIn(page, account);
  await expect(page).toHaveURL("/panel");
  return page.goto(path);
}

const rowOf = (page: Page, { email }: Account) =>
  page.getByRole("listitem").filter({ hasText: email });

test("oturumsuz ziyaretçi ve normal kullanıcı gerçek 404 alır", async ({
  page,
  request,
  account,
}) => {
  for (const path of ["/yonetim", USERS_PATH]) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect.soft(response.status(), path).toBe(404);
    expect
      .soft(await response.text(), path)
      .not.toMatch(/Yönetim|Kullanıcılar/);
  }
  await signIn(page, account);
  await expect(page).toHaveURL("/panel");
  for (const path of ["/yonetim", USERS_PATH]) {
    const response = await page.goto(path);
    expect.soft(response?.status(), path).toBe(404);
    expect
      .soft(await response?.text(), path)
      .not.toMatch(/Yönetim|Kullanıcılar/);
    await expect.soft(page).toHaveTitle(/Sayfa bulunamadı/);
  }
  await page.goto("/profil");
  await expect(page.getByLabel("Görünen ad")).toBeVisible();
  await expect(page.getByRole("link", { name: "Yönetim paneli" })).toHaveCount(
    0,
  );
});

test("yönetici sayıları ve kullanıcıları görür, kayıt içeriğini görmez", async ({
  page,
  manager,
  account,
}) => {
  const problems = collectProblems(page);
  const secret = {
    make: "Gizlimarka",
    notes: "gizli-not-metni",
    listing_url: "https://ilan.example.com/gizli-ilan",
  };
  await addReport(account, undefined, 1, { ...sampleMotorcycle, ...secret });
  await open(page, manager, "/profil");
  await page.getByRole("link", { name: "Yönetim paneli" }).click();
  await expect(page).toHaveURL("/yonetim");
  await expect(page.getByText("Rapor hazır")).toBeVisible();
  await expectSoundLayout(page);
  const overviewHtml = await page.content();

  await page.getByRole("link", { name: "Kullanıcıları gör" }).click();
  await expect(page).toHaveURL(USERS_PATH);
  const row = rowOf(page, account);
  await expect(row).toContainText("Açık");
  await expect(row).toContainText(/Motosiklet\s*1/);
  await expect(row).toContainText(/Analiz\s*1/);
  await expect(rowOf(page, manager).getByRole("button")).toHaveCount(0);
  await expectSoundLayout(page);

  await page.reload();
  await expect(row).toBeVisible();
  for (const html of [overviewHtml, await page.content()]) {
    for (const text of [
      ...Object.values(secret),
      sampleReport.summary,
      "analysis-images",
    ]) {
      expect.soft(html).not.toContain(text);
    }
  }
  expect(problems).toEqual([]);
});

test("hesap klavyeyle kapatılır; giriş yanlış şifre gibi reddedilir, açılınca çalışır", async ({
  page,
  browser,
  manager,
  account,
}) => {
  await addMotorcycles(account);
  await open(page, manager, USERS_PATH);
  await page.waitForLoadState("networkidle");
  const row = rowOf(page, account);
  await row.getByRole("button", { name: "Hesabı kapat" }).focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("en geç 1 saat");
  await expect(dialog.getByRole("button", { name: "Vazgeç" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  // Tarayıcı "close" olayını pencere gizlendikten birkaç ms sonra gönderir. Test ondan
  // önce Enter'a basarsa pencere yeniden açılmaz; içerik kalkana kadar beklenir.
  await expect(page.locator("dialog form")).toHaveCount(0);
  expect(await isClosed(account)).toBe(false);

  await page.keyboard.press("Enter");
  // Pencere açılıp focus yerleşmeden basılan Tab arkadaki sayfaya giderdi.
  await expect(dialog.getByRole("button", { name: "Vazgeç" })).toBeFocused();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(page.getByText("Hesap kapatıldı")).toBeVisible();
  await expect(row).toContainText("Kapalı");
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  await expectSoundLayout(page);

  const visitor = await browser.newPage();
  await signIn(visitor, { ...account, password: "Yanlis-Sifre-1" });
  const message = visitor.locator("form [data-slot=alert]");
  await expect(message).toBeVisible();
  const wrongPassword = await message.textContent();
  await signIn(visitor, account);
  await expect(message).toHaveText(wrongPassword ?? "");

  await row.getByRole("button", { name: "Hesabı aç" }).click();
  await expect(page.getByText("Hesap açıldı")).toBeVisible();
  await expect(row).toContainText("Açık");
  await signIn(visitor, account);
  await expect(visitor).toHaveURL("/panel");
  await visitor.goto("/motosikletler");
  await expect(visitor.getByText("Örnek Marka N250")).toBeVisible();
  await visitor.close();
});

test("değiştirilen veya yetkisiz gönderilen kapatma isteği reddedilir", async ({
  page,
  browser,
  manager,
  account,
}) => {
  await open(page, manager, USERS_PATH);
  await page.waitForLoadState("networkidle");
  // Gerçek istek yakalanır ama sunucuya gönderilmez.
  let captured: { headers: Record<string, string>; body: string } | undefined;
  await page.route(`**${USERS_PATH}*`, async (route) => {
    const request = route.request();
    if (request.method() !== "POST") return route.fallback();
    captured = {
      headers: await request.allHeaders(),
      body: request.postData() ?? "",
    };
    await route.abort();
  });
  await rowOf(page, account).getByRole("button").click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Hesabı kapat" })
    .click();
  await expect(page.getByText("İşlem tamamlanamadı")).toBeVisible();
  if (!captured) throw new Error("İstek yakalanamadı");
  const { headers, body } = captured;
  expect(body).toContain(account.id);

  const send = async (sender: Page, targetId: string) => {
    const response = await sender.request.post(USERS_PATH, {
      maxRedirects: 0,
      headers: {
        "content-type": headers["content-type"],
        "next-action": headers["next-action"],
        accept: "text/x-component",
        origin: new URL(page.url()).origin,
      },
      data: body.replaceAll(account.id, targetId),
    });
    return { status: response.status(), text: await response.text() };
  };

  // Yöneticinin kendi kimliği yazılır.
  const self = await send(page, manager.id);
  expect(self.text).toContain("Bu hesap değiştirilemez");
  expect(await isClosed(manager)).toBe(false);

  // Aynı istek oturumsuz ve normal kullanıcıyla gönderilir.
  const visitor = await browser.newPage();
  expect((await send(visitor, account.id)).status).toBe(404);
  await signIn(visitor, account);
  await expect(visitor).toHaveURL("/panel");
  expect((await send(visitor, account.id)).status).toBe(404);
  await visitor.close();
  expect(await isClosed(account)).toBe(false);

  // Yetkisi alınan yönetici, oturumu açık olsa da işlem yapamaz ve paneli açamaz.
  await setRole(manager, null);
  expect((await send(page, account.id)).status).toBe(404);
  expect(await isClosed(account)).toBe(false);
  expect((await page.goto("/yonetim"))?.status()).toBe(404);

  // Yakalanan istek geçerliydi: yetki geri verilince aynı istek çalışır.
  await setRole(manager, "admin");
  await send(page, account.id);
  expect(await isClosed(account)).toBe(true);
});

test("olmayan liste sayfası ilk sayfaya döner", async ({ page, manager }) => {
  await open(page, manager, `${USERS_PATH}?sayfa=999`);
  await expect(page).toHaveURL(USERS_PATH);
  await expect(rowOf(page, manager)).toBeVisible();
});
