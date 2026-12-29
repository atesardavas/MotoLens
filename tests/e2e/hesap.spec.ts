import type { BrowserContext, Page } from "@playwright/test";

import { waitForFreshWindow } from "../rate-limit-window";
import {
  admin,
  countEmails,
  expect,
  readEmailLink,
  signIn,
  test,
  uniqueEmail,
} from "./fixtures";

const heading = (page: Page, name: string) =>
  page.getByRole("heading", { level: 1, name });

async function sessionCookies(context: BrowserContext) {
  return (await context.cookies()).filter(({ name }) =>
    name.includes("-auth-token"),
  );
}

/** Erişim belgesinin süresi dolmuş gibi yapar; yenileme belgesi (refresh token) kalır. */
async function expireSession(context: BrowserContext) {
  const cookies = await sessionCookies(context);
  const encoded = cookies
    .sort((a, b) => a.name.localeCompare(b.name))
    .map(({ value }) => value)
    .join("")
    .replace("base64-", "");
  const session = JSON.parse(Buffer.from(encoded, "base64url").toString());
  session.expires_at = 1;
  const { name, ...rest } = cookies[0];
  const baseName = name.replace(/\.\d+$/, "");
  await context.clearCookies({ name: /-auth-token/ });
  const value = `base64-${Buffer.from(JSON.stringify(session)).toString("base64url")}`;
  await context.addCookies(
    (value.match(/.{1,3000}/g) ?? []).map((chunk, index) => ({
      ...rest,
      name: `${baseName}.${index}`,
      value: chunk,
    })),
  );
}

/** Çıkış telefonda yalnızca üç çizgi menüdedir; menü her genişlikte vardır. */
async function signOut(page: Page) {
  await page.getByRole("button", { name: "Menü", exact: true }).click();
  await page
    .getByRole("navigation", { name: "Site menüsü" })
    .getByRole("button", { name: "Çıkış yap" })
    .click();
}

test("kayıt, e-posta doğrulama, çıkış ve yeniden giriş", async ({ page }) => {
  const email = uniqueEmail();
  const password = "Deneme-Sifre-1";

  await page.goto("/kayit");
  await page.getByLabel("E-posta").fill(email);
  await page.getByLabel("Şifre", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Hesap oluştur" }).click();
  await expect(heading(page, "E-postanı kontrol et")).toBeFocused();

  // Doğrulamadan giriş yapılamaz.
  await signIn(page, { id: "", email, password });
  await expect(page.locator("[data-slot=alert]")).toContainText(
    "E-postanı doğrulamadıysan",
  );

  const link = await readEmailLink(email);
  expect(link.subject).toBe("Motolens: e-posta adresini doğrula");
  // E-posta programının yoklaması bağlantıyı harcamaz.
  expect((await page.request.head(link.path)).status()).toBe(204);
  await page.goto(link.path);
  await expect(page).toHaveURL("/panel");

  await signOut(page);
  await expect(page.getByText("Çıkış yapıldı")).toBeVisible();
  expect(await sessionCookies(page.context())).toEqual([]);
  await page.goto("/profil");
  await expect(page).toHaveURL("/giris?next=%2Fprofil");

  // Kullanılmış bağlantı ikinci kez çalışmaz.
  await page.goto(link.path);
  await expect(page).toHaveURL("/dogrulama-gonder?durum=gecersiz");
  await expect(page.getByText("Bağlantı geçersiz")).toBeVisible();

  await signIn(page, { id: "", email, password }, "/giris?next=%2Fprofil");
  await expect(page).toHaveURL("/profil");
  await expect(page.getByText(email)).toBeVisible();

  const { data } = await admin.auth.admin.listUsers({ perPage: 1000 });
  const user = data.users.find((candidate) => candidate.email === email);
  if (user) await admin.auth.admin.deleteUser(user.id);
});

test("çok bilinen şifreyle kayıt olunmaz, nedeni alanın altında yazar", async ({
  page,
}) => {
  const email = uniqueEmail();
  await page.goto("/kayit");
  await page.getByLabel("E-posta").fill(email);
  const password = page.getByLabel("Şifre", { exact: true });
  await password.fill("12345678");
  await page.getByRole("button", { name: "Hesap oluştur" }).click();
  await expect(password).toHaveAccessibleDescription(/çok kolay tahmin edilir/);
  await expect(password).toBeFocused();
  await expect(page).toHaveURL("/kayit");
  expect(await countEmails(email)).toBe(0);
});

test("şifre sıfırlama: yeni şifre çalışır, eski şifre ve bağlantı çalışmaz", async ({
  page,
  account,
  browser,
}, { project }) => {
  // Başka cihazdaki oturum
  const other = await browser.newContext({ baseURL: project.use.baseURL });
  const otherPage = await other.newPage();
  await signIn(otherPage, account);
  await expect(otherPage).toHaveURL("/panel");

  await page.goto("/giris");
  await page.getByRole("link", { name: "Şifremi unuttum" }).click();
  await expect(heading(page, "Şifremi unuttum")).toBeVisible();
  await page.getByLabel("E-posta").fill(account.email);
  await page.getByRole("button", { name: "Bağlantı gönder" }).click();
  await expect(heading(page, "E-postanı kontrol et")).toBeVisible();

  const link = await readEmailLink(account.email);
  await page.goto(link.path);
  await expect(heading(page, "Yeni şifre belirle")).toBeVisible();

  const field = page.getByRole("textbox", { name: "Yeni şifre" });
  const save = page.getByRole("button", { name: "Şifreyi kaydet" });
  await field.fill("kisa");
  await save.click();
  await expect(field).toHaveAccessibleDescription(
    "Şifre kısa. En az 8 karakter yaz.",
  );
  await field.fill("Galatasaray1905");
  await save.click();
  await expect(field).toHaveAccessibleDescription(/çok kolay tahmin edilir/);

  await field.fill(account.password);
  await save.click();
  await expect(field).toHaveAccessibleDescription(
    "Bu, eski şifrenle aynı. Farklı bir şifre yaz.",
  );
  await expect(field).toBeFocused();
  await field.fill("Yepyeni-Sifre-2");
  await save.click();
  await expect(page.getByText("Şifren değişti")).toBeVisible();

  // Diğer cihazın oturumu artık yenilenemez.
  await expireSession(other);
  await otherPage.goto("/panel");
  await expect(otherPage).toHaveURL(/durum=oturum-bitti/);
  await other.close();

  await signOut(page);
  await expect(page.getByText("Çıkış yapıldı")).toBeVisible();
  await page.goto(link.path);
  await expect(page).toHaveURL("/sifremi-unuttum?durum=gecersiz");

  await signIn(page, account);
  await expect(page.getByText("E-posta veya şifre hatalı.")).toBeVisible();
  await signIn(page, { ...account, password: "Yepyeni-Sifre-2" });
  await expect(page).toHaveURL("/panel");
});

test("yeni şifre sayfası bağlantı olmadan açılmaz", async ({
  page,
  account,
}) => {
  await page.goto("/sifre-yenile");
  await expect(page).toHaveURL("/sifremi-unuttum?durum=gecersiz");

  // Şifreyle giriş yapmış olmak da yetmez.
  await signIn(page, account);
  await expect(page).toHaveURL("/panel");
  const response = await page.request.get("/sifre-yenile", {
    maxRedirects: 0,
  });
  expect(response.headers().location ?? (await response.text())).toContain(
    "/sifremi-unuttum",
  );
});

test("bozuk e-posta bağlantısı açıklamayla reddedilir", async ({ page }) => {
  const token = "a".repeat(56);
  for (const [query, target] of [
    ["", "/dogrulama-gonder"],
    [`token_hash=${token}&type=email`, "/dogrulama-gonder"],
    [`token_hash=${token}&type=recovery`, "/sifremi-unuttum"],
    [`token_hash=${token}&type=magiclink`, "/dogrulama-gonder"],
  ]) {
    await page.goto(`/auth/confirm?${query}`);
    await expect(page).toHaveURL(`${target}?durum=gecersiz`);
  }
  expect(await sessionCookies(page.context())).toEqual([]);
});

test("mesajlar e-postanın kayıtlı olup olmadığını ele vermez (T-11)", async ({
  page,
  account,
}) => {
  const texts: Record<string, string[]> = { giris: [], sifre: [], kayit: [] };
  for (const email of [account.email, uniqueEmail()]) {
    await signIn(page, { id: "", email, password: "yanlis-sifre" });
    texts.giris.push(await page.locator("[data-slot=alert]").innerText());

    await page.goto("/sifremi-unuttum");
    await page.getByLabel("E-posta").fill(email);
    await page.getByRole("button", { name: "Bağlantı gönder" }).click();
    await expect(heading(page, "E-postanı kontrol et")).toBeVisible();
    texts.sifre.push(await page.locator("main").innerText());

    await page.goto("/kayit");
    await page.getByLabel("E-posta").fill(email);
    await page.getByLabel("Şifre", { exact: true }).fill("Deneme-Sifre-1");
    await page.getByRole("button", { name: "Hesap oluştur" }).click();
    await expect(heading(page, "E-postanı kontrol et")).toBeVisible();
    texts.kayit.push(await page.locator("main").innerText());
  }
  for (const [known, unknown] of Object.values(texts)) {
    expect(known).toBe(unknown);
  }
  // Kayıtlı adrese yalnızca sıfırlama e-postası gitti, ikinci kayıt e-postası gitmedi.
  expect(await countEmails(account.email)).toBe(1);
});

test("kayıt olup aynı şifreyle giriş yapmak hesabı ele vermez (T-11)", async ({
  page,
  account,
}) => {
  const outcomes: string[][] = [];
  for (const email of [account.email, uniqueEmail()]) {
    const password = "Saldirgan-Sifresi-1";
    await page.goto("/kayit");
    await page.getByLabel("E-posta").fill(email);
    await page.getByLabel("Şifre", { exact: true }).fill(password);
    await page.getByRole("button", { name: "Hesap oluştur" }).click();
    await expect(heading(page, "E-postanı kontrol et")).toBeVisible();

    await page.goto("/giris");
    await page.getByLabel("E-posta").fill(email);
    await page.getByLabel("Şifre", { exact: true }).fill(password);
    const answered = page.waitForResponse(
      (response) => response.request().method() === "POST",
    );
    await page.getByRole("button", { name: "Giriş yap" }).click();
    const status = (await answered).status();
    await page.waitForLoadState("networkidle");
    outcomes.push([
      String(status),
      page.url(),
      await page.locator("main").innerText(),
    ]);
  }
  expect(outcomes[1]).toEqual(outcomes[0]);
  await page
    .getByRole("link", { name: "Yeni doğrulama bağlantısı iste" })
    .click();
  await expect(heading(page, "Yeni doğrulama bağlantısı")).toBeVisible();
});

test("giriş sonrası başka siteye yönlendirilmez (T-12)", async ({
  page,
  account,
}) => {
  await signIn(page, account, "/giris?next=%2F%2Fkotu.example%2Fpanel");
  await expect(page).toHaveURL("/panel");
});

test("gizli alan değiştirilse de başka siteye yönlendirilmez (T-12)", async ({
  page,
  account,
}) => {
  await page.goto("/giris");
  await page.locator("input[name=next]").evaluate((input: HTMLInputElement) => {
    input.value = "https://kotu.example";
  });
  await page.getByLabel("E-posta").fill(account.email);
  await page.getByLabel("Şifre", { exact: true }).fill(account.password);
  await page.getByRole("button", { name: "Giriş yap" }).click();
  await expect(page).toHaveURL("/panel");
});

test("5 yanlış denemeden sonra doğru şifre de bekletilir", async ({
  page,
  account,
}) => {
  test.setTimeout(90_000); // Yeni sayaç dilimi beklenebilir.
  await waitForFreshWindow();
  await page.goto("/giris");
  await page.getByLabel("E-posta").fill(account.email);
  const password = page.getByLabel("Şifre", { exact: true });
  const submit = page.getByRole("button", { name: "Giriş yap" });
  const alert = page.locator("[data-slot=alert]");
  for (let attempt = 0; attempt < 5; attempt++) {
    // Her turda yazılır: JavaScript yüklenmeden basılırsa form sayfayı yeniler ve
    // şifre alanı boş döner.
    await password.fill("yanlis-sifre");
    const answered = page.waitForResponse(
      (response) => response.request().method() === "POST",
    );
    await submit.click();
    await answered;
    await expect(alert).toContainText("E-posta veya şifre hatalı.");
  }
  await password.fill(account.password);
  await submit.click();
  await expect(alert).toContainText("Çok fazla deneme yapıldı");
  await expect(alert).toContainText(/\d+ dakika sonra yeniden dene/);
  await expect(page.getByLabel("E-posta")).toHaveValue(account.email);
});

test("süresi dolan oturum kendiliğinden yenilenir", async ({
  page,
  account,
}) => {
  await signIn(page, account);
  await expect(page).toHaveURL("/panel");
  await expireSession(page.context());
  const before = (await sessionCookies(page.context())).map((c) => c.value);

  await page.goto("/profil");
  await expect(page).toHaveURL("/profil");
  const after = (await sessionCookies(page.context())).map((c) => c.value);
  expect(after).not.toEqual(before);
});

test("kapatılmış oturum açıklamayla girişe gider ve kaldığı yere döner", async ({
  page,
  account,
}) => {
  await signIn(page, account);
  await expect(page).toHaveURL("/panel");
  // Şifre yönetici tarafından değişince bütün oturumlar kapanır.
  await admin.auth.admin.updateUserById(account.id, {
    password: "Yonetici-Sifresi-3",
  });
  await expireSession(page.context());

  await page.goto("/analizler/yeni");
  await expect(page).toHaveURL(
    "/giris?next=%2Fanalizler%2Fyeni&durum=oturum-bitti",
  );
  await expect(page.getByText("Oturumun kapandı")).toBeVisible();
  expect(await sessionCookies(page.context())).toEqual([]);

  await page.getByLabel("E-posta").fill(account.email);
  await page.getByLabel("Şifre", { exact: true }).fill("Yonetici-Sifresi-3");
  await page.getByRole("button", { name: "Giriş yap" }).click();
  await expect(page).toHaveURL("/analizler/yeni");
});

test("oturum çerezini tarayıcıdaki JavaScript okuyamaz (T-13)", async ({
  page,
  account,
}) => {
  await signIn(page, account);
  await expect(page).toHaveURL("/panel");
  const cookies = await sessionCookies(page.context());
  expect(cookies.length).toBeGreaterThan(0);
  for (const cookie of cookies) {
    expect(cookie).toMatchObject({
      httpOnly: true,
      secure: true,
      sameSite: "Lax",
    });
  }
  expect(
    await page.evaluate(() => [document.cookie, localStorage.length]),
  ).toEqual(["", 0]);
  // Girişi olan kişi giriş ve kayıt sayfasını görmez.
  for (const path of ["/giris", "/kayit", "/sifremi-unuttum"]) {
    await page.goto(path);
    await expect(page).toHaveURL("/panel");
  }
});

test("oturumsuz ziyaretçi hiçbir kişisel sayfayı göremez", async ({
  request,
}) => {
  for (const path of [
    "/panel",
    "/profil",
    "/motosikletler",
    "/motosikletler/yeni",
    "/motosikletler/00000000-0000-4000-8000-000000000000",
    "/motosikletler/00000000-0000-4000-8000-000000000000/duzenle",
    "/analizler",
    "/analizler/yeni",
    "/analizler/00000000-0000-4000-8000-000000000000",
  ]) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status()).toBe(307);
    expect(response.headers().location).toContain("/giris?next=");
  }
});

test("profil: ad kaydedilir, formda gönderilen başka kimlik yok sayılır", async ({
  page,
  account,
}) => {
  const victim = await admin.auth.admin.createUser({
    email: uniqueEmail(),
    password: "Kurban-Sifresi-4",
    email_confirm: true,
  });
  const victimId = victim.data.user?.id ?? "";
  await signIn(page, account, "/giris?next=%2Fprofil");

  await page.getByLabel("Görünen ad").fill("  Çağrı Işık  ");
  await page.getByRole("form", { name: "Profil" }).evaluate((form, id) => {
    for (const name of ["id", "userId", "owner_id"]) {
      const input = document.createElement("input");
      Object.assign(input, { type: "hidden", name, value: id });
      form.append(input);
    }
  }, victimId);
  await page.getByRole("button", { name: "Profili kaydet" }).click();
  await expect(page.getByText("Profil kaydedildi")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Görünen ad")).toHaveValue("Çağrı Işık");

  const { data } = await admin
    .from("profiles")
    .select("id, display_name")
    .in("id", [account.id, victimId]);
  expect(data).toHaveLength(2);
  expect(data).toEqual(
    expect.arrayContaining([
      { id: account.id, display_name: "Çağrı Işık" },
      { id: victimId, display_name: null },
    ]),
  );
  await admin.auth.admin.deleteUser(victimId);
});

test("profil kaydederken oturum bittiyse girişe gider", async ({
  page,
  account,
}) => {
  await signIn(page, account, "/giris?next=%2Fprofil");
  await expect(page).toHaveURL("/profil");
  await page.context().clearCookies();
  await page.getByLabel("Görünen ad").fill("Kaydedilmemeli");
  await page.getByRole("button", { name: "Profili kaydet" }).click();
  await expect(page).toHaveURL("/giris?next=%2Fprofil&durum=oturum-bitti");
  const { data } = await admin
    .from("profiles")
    .select("display_name")
    .eq("id", account.id)
    .single();
  expect(data).toEqual({ display_name: null });
});

test("bağlantı kesilince yazılanlar kalır ve yeniden denenebilir", async ({
  page,
  account,
}) => {
  await page.goto("/giris");
  await page.getByLabel("E-posta").fill(account.email);
  await page.getByLabel("Şifre", { exact: true }).fill(account.password);
  await page.context().setOffline(true);
  await page.getByRole("button", { name: "Giriş yap" }).click();
  await expect(page.locator("[data-slot=alert]")).toContainText(
    "Bağlantı kesilmiş olabilir.",
  );
  await expect(page.getByLabel("Şifre", { exact: true })).toHaveValue(
    account.password,
  );
  await page.context().setOffline(false);
  await page.getByRole("button", { name: "Giriş yap" }).click();
  await expect(page).toHaveURL("/panel");
});

test("şifre göster/gizle klavyeyle çalışır", async ({ page }) => {
  await page.goto("/giris");
  const password = page.getByLabel("Şifre", { exact: true });
  await password.fill("ornek-sifre");
  await page.keyboard.press("Tab");
  const toggle = page.getByRole("button", { name: "Şifre: Göster" });
  await expect(toggle).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(password).toHaveAttribute("type", "text");
  await expect(password).toHaveValue("ornek-sifre");
  await page.getByRole("button", { name: "Şifre: Gizle" }).click();
  await expect(password).toHaveAttribute("type", "password");
});

test.describe("JavaScript yüklenmeden", () => {
  test.use({ javaScriptEnabled: false });

  test("giriş çalışır; hata sayfada görünür, şifre adres çubuğuna yazılmaz", async ({
    page,
    account,
  }) => {
    await signIn(page, { ...account, password: "yanlis-sifre" });
    await expect(page.getByText("E-posta veya şifre hatalı.")).toBeVisible();
    await expect(page.getByLabel("E-posta")).toHaveValue(account.email);
    expect(await page.content()).not.toContain("yanlis-sifre");
    expect(page.url()).not.toContain("sifre");

    await page.getByLabel("Şifre", { exact: true }).fill(account.password);
    await page.getByRole("button", { name: "Giriş yap" }).click();
    await expect(page).toHaveURL("/panel");
  });
});
