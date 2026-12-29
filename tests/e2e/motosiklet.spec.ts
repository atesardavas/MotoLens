import type { Page } from "@playwright/test";

import {
  addMotorcycles,
  addReport,
  admin,
  createAccount,
  expect,
  listFolders,
  sampleMotorcycle,
  signedInTest,
  signIn,
  test,
  type Account,
} from "./fixtures";

const heading = (page: Page, name: string) =>
  page.getByRole("heading", { level: 1, name });

const alert = (page: Page) => page.locator("main [data-slot=alert]");

async function openAs(page: Page, account: Account, path: string) {
  await signIn(page, account, `/giris?next=${encodeURIComponent(path)}`);
  await expect(page).toHaveURL(path);
}

const readRows = async (ownerId: string) =>
  (
    await admin
      .from("motorcycles")
      .select(
        "make, model, model_year, mileage_km, asking_price, currency, engine_type, vehicle_type, listing_url, notes",
      )
      .eq("owner_id", ownerId)
  ).data;

test("ekle, gör, düzenle, sil", async ({ page, account }) => {
  await openAs(page, account, "/motosikletler");
  await expect(page.getByText("Henüz motosikletin yok")).toBeVisible();
  await page.getByRole("link", { name: "İlk motosikletini ekle" }).click();
  await expect(heading(page, "Motosiklet ekle")).toBeFocused();

  await page.getByLabel("Scooter").check();
  await page.getByLabel("Marka").fill(" Örnek Scooter ");
  await page.getByLabel("Model", { exact: true }).fill("S125");
  await page.getByLabel("Model yılı").fill("2021");
  await page.getByLabel("Motor tipi").selectOption("Elektrikli");
  const mileage = page.getByLabel("Kilometre");
  await expect(mileage).toHaveAttribute("inputmode", "numeric");
  await mileage.fill("12500");
  await mileage.blur();
  await expect(mileage).toHaveValue("12.500");
  await page.getByLabel("Fiyat").fill("5000");
  await page.getByLabel("Birim").selectOption("€ Euro");
  await page.getByLabel("İlan bağlantısı").fill("https://ilan.example.com/1");
  await page.getByLabel("Notların").fill("Fren sesi\n<b>sorulacak</b>");
  await page.getByRole("button", { name: "Kaydet" }).click();

  await expect(page).toHaveURL(/\/motosikletler\/[\w-]+\?bildirim=eklendi$/);
  await expect(heading(page, "Örnek Scooter S125")).toBeFocused();
  await expect(alert(page)).toContainText("Motosiklet eklendi");
  await expect(page.getByText("12.500 km")).toBeVisible();
  await expect(page.getByText("5.000 €")).toBeVisible();
  // Not düz metindir; HTML olarak çalışmaz.
  await expect(page.getByText("<b>sorulacak</b>")).toBeVisible();
  const listing = page.getByRole("link", { name: /ilan\.example\.com/ });
  await expect(listing).toHaveAttribute("href", "https://ilan.example.com/1");
  await expect(listing).toHaveAttribute("rel", /noopener noreferrer/);

  await page.getByRole("link", { name: "Bilgileri düzenle" }).click();
  await expect(heading(page, "Motosikleti düzenle")).toBeVisible();
  await expect(page.getByLabel("Scooter")).toBeChecked();
  await expect(page.getByLabel("Fiyat")).toHaveValue("5.000");
  await page.getByLabel("Fiyat").fill("4.750");
  await page.getByLabel("Kilometre").fill("");
  await page.getByRole("button", { name: "Değişiklikleri kaydet" }).click();
  await expect(alert(page)).toContainText("Değişiklikler kaydedildi");
  await expect(page.getByText("4.750 €")).toBeVisible();
  expect(await readRows(account.id)).toEqual([
    {
      make: "Örnek Scooter",
      model: "S125",
      model_year: 2021,
      mileage_km: null,
      asking_price: 4750,
      currency: "EUR",
      engine_type: "electric",
      vehicle_type: "scooter",
      listing_url: "https://ilan.example.com/1",
      notes: "Fren sesi\n<b>sorulacak</b>",
    },
  ]);

  await page.getByRole("button", { name: "Motosikleti sil" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Örnek Scooter S125");
  await expect(dialog.getByRole("button", { name: "Vazgeç" })).toBeFocused();
  await dialog.getByRole("button", { name: "Motosikleti sil" }).click();
  await expect(page).toHaveURL("/motosikletler?bildirim=silindi");
  await expect(alert(page)).toContainText("Motosiklet silindi");
  await expect(page.getByText("Henüz motosikletin yok")).toBeVisible();
  expect(await readRows(account.id)).toEqual([]);
});

test("mantıksız değerler alanında açıklanır, yazılanlar kalır", async ({
  page,
  account,
}) => {
  await openAs(page, account, "/motosikletler/yeni");
  const save = page.getByRole("button", { name: "Kaydet" });
  await save.click();
  await expect(
    page.getByText("Gönderilemedi: 4 alanda düzeltme gerekiyor."),
  ).toBeVisible();
  await expect(page.getByLabel("Motosiklet", { exact: true })).toBeFocused();
  await expect(
    page.getByText("Motosiklet mi scooter mı, birini seç."),
  ).toBeVisible();

  await page.getByLabel("Motosiklet", { exact: true }).check();
  await page.getByLabel("Marka").fill("Örnek");
  await page.getByLabel("Model", { exact: true }).fill("N250");
  const year = page.getByLabel("Model yılı");
  const mileage = page.getByLabel("Kilometre");
  const price = page.getByLabel("Fiyat");

  // Tarayıcıda, alandan çıkınca
  await year.fill("2019");
  await mileage.fill("-5");
  await mileage.blur();
  await expect(mileage).toHaveAccessibleDescription(
    "Yalnızca tam sayı yaz. Örnek: 12.500",
  );
  await price.fill("-1");
  await save.click();
  await expect(mileage).toBeFocused();
  await expect(price).toHaveAccessibleDescription(/Kuruşsuz/);

  // Sunucuda
  await year.fill("2199");
  await mileage.fill("9999999");
  await price.fill("0");
  await page.getByLabel("İlan bağlantısı").fill("javascript:alert(1)");
  await page.getByLabel("Notların").fill("Bu not kaybolmasın");
  await save.click();
  await expect(year).toHaveAccessibleDescription(/^Yıl 1900 ile/);
  await expect(year).toBeFocused();
  await expect(mileage).toHaveAccessibleDescription(/Kilometre çok yüksek/);
  await expect(price).toHaveAccessibleDescription(/Bilmiyorsan boş bırak/);
  await expect(page.getByLabel("İlan bağlantısı")).toHaveAccessibleDescription(
    /https:\/\/ ile başlamalı/,
  );
  await expect(page.getByLabel("Notların")).toHaveValue("Bu not kaybolmasın");
  await expect(page.getByLabel("Marka")).toHaveValue("Örnek");
  await expect(page.getByLabel("Motosiklet", { exact: true })).toBeChecked();
  expect(await readRows(account.id)).toEqual([]);

  // Bağlantı kesilince de yazılanlar durur ve yeniden denenir.
  await year.fill("2019");
  await mileage.fill("");
  await price.fill("");
  await page.getByLabel("İlan bağlantısı").fill("");
  await page.context().setOffline(true);
  await save.click();
  await expect(alert(page)).toContainText("Bağlantı kesilmiş olabilir");
  await page.context().setOffline(false);
  await save.click();
  await expect(alert(page)).toContainText("Motosiklet eklendi");
  expect(await readRows(account.id)).toHaveLength(1);
});

test("başkasının kaydı 404 verir; istek değiştirilse de kayıt korunur (T-01)", async ({
  page,
  account,
}) => {
  const victim = await createAccount();
  const [victimId] = await addMotorcycles(victim);
  const [ownId] = await addMotorcycles(account);
  await openAs(page, account, "/motosikletler");

  for (const path of [
    `/motosikletler/${victimId}`,
    `/motosikletler/${victimId}/duzenle`,
    "/motosikletler/bozuk-kimlik",
  ]) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(404);
    await expect(heading(page, "Motosiklet bulunamadı")).toBeVisible();
  }
  // Başkasının kaydı yeni analizde de seçilemez.
  await page.goto(`/analizler/yeni?motosiklet=${victimId}`);
  await expect(page.getByRole("radio")).toHaveCount(1);

  // Kendi formunun isteğinde kimliği kurbanınkiyle değiştirir.
  let changed = 0;
  await page.route("**/motosikletler/**", async (route) => {
    const body = route.request().postData();
    if (route.request().method() !== "POST" || !body?.includes(ownId)) {
      return route.fallback();
    }
    changed++;
    await route.continue({ postData: body.replaceAll(ownId, victimId) });
  });
  await page.goto(`/motosikletler/${ownId}/duzenle`);
  await page.getByLabel("Marka").fill("Ele geçirildi");
  await page.getByRole("button", { name: "Değişiklikleri kaydet" }).click();
  await expect(alert(page)).toContainText("Kayıt bulunamadı");
  expect(changed).toBe(1);

  await page.goto(`/motosikletler/${ownId}`);
  await page.getByRole("button", { name: "Motosikleti sil" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Motosikleti sil" }).click();
  await expect(dialog).toContainText("Kayıt bulunamadı");
  expect(changed).toBe(2);

  expect(await readRows(victim.id)).toMatchObject([
    { make: sampleMotorcycle.make },
  ]);
  await admin.auth.admin.deleteUser(victim.id);
});

test("analizi olan motosiklet, analizleri ve fotoğraflarıyla silinir (K-13)", async ({
  page,
  account,
}) => {
  const { motorcycleId } = await addReport(account);
  await openAs(page, account, `/motosikletler/${motorcycleId}`);
  await page.getByRole("button", { name: "Motosikleti sil" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText(
    "bütün analizleri, raporları ve fotoğrafları da silinir",
  );
  await dialog.getByRole("button", { name: "Motosikleti sil" }).click();
  await expect(page).toHaveURL("/motosikletler?bildirim=silindi");
  expect(await readRows(account.id)).toHaveLength(0);
  expect(await listFolders(account)).toEqual([]);
  await page.goto("/analizler");
  await expect(page.getByText("Geçmişin boş")).toBeVisible();
});

test("liste 20 kayıtta bir sayfalanır", async ({ page, account }) => {
  await addMotorcycles(
    account,
    Array.from({ length: 21 }, (_, index) => ({
      ...sampleMotorcycle,
      model: `No ${index + 1}`,
    })),
  );
  await openAs(page, account, "/motosikletler");
  const items = page.locator("main ul > li");
  await expect(items).toHaveCount(20);
  await expect(items.first()).toContainText("No 21");
  await page.getByRole("link", { name: "Sonraki" }).click();
  await expect(items).toHaveCount(1);
  await expect(items).toContainText("No 1");
  await page.goto("/motosikletler?sayfa=9");
  await expect(page).toHaveURL("/motosikletler");
});

test("düzenlerken oturum bittiyse girişe gider ve kayıt değişmez", async ({
  page,
  account,
}) => {
  const [id] = await addMotorcycles(account);
  await openAs(page, account, `/motosikletler/${id}/duzenle`);
  await page.context().clearCookies();
  await page.getByLabel("Marka").fill("Kaydedilmemeli");
  await page.getByRole("button", { name: "Değişiklikleri kaydet" }).click();
  await expect(page).toHaveURL(/^[^?]+\/giris\?next=.*durum=oturum-bitti$/);
  expect(await readRows(account.id)).toMatchObject([
    { make: sampleMotorcycle.make },
  ]);
});

signedInTest(
  "ayrıntıdan analize geçince motosiklet seçili gelir",
  async ({ page, session }) => {
    await page.goto(`/motosikletler/${session.motorcycleId}`);
    await page.getByRole("link", { name: "Bu motosikleti analiz et" }).click();
    // Aynı adlı başka kayıt olabilir; seçili olan, gelinen kaydın kendisidir.
    await expect(
      page.locator(`input[value="${session.motorcycleId}"]`),
    ).toBeChecked();
  },
);

test.describe("JavaScript yüklenmeden", () => {
  test.use({ javaScriptEnabled: false });

  test("kayıt eklenir; hatada yazılanlar geri gelir", async ({
    page,
    account,
  }) => {
    await openAs(page, account, "/motosikletler/yeni");
    await page.getByLabel("Scooter").check();
    await page.getByLabel("Marka").fill("Örnek");
    await page.getByLabel("Model", { exact: true }).fill("S125");
    await page.getByLabel("Model yılı").fill("1850");
    await page.getByLabel("Motor tipi").selectOption("electric");
    await page.getByRole("button", { name: "Kaydet" }).click();
    await expect(page.getByText(/^Yıl 1900 ile/)).toBeVisible();
    await expect(page.getByLabel("Scooter")).toBeChecked();
    await expect(page.getByLabel("Marka")).toHaveValue("Örnek");
    await expect(page.getByLabel("Motor tipi")).toHaveValue("electric");
    await page.getByLabel("Model yılı").fill("2021");
    await page.getByRole("button", { name: "Kaydet" }).click();
    await expect(heading(page, "Örnek S125")).toBeVisible();
  });
});
