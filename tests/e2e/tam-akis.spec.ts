import type { Locator, Page } from "@playwright/test";
import sharp from "sharp";

import { admin, expect, readEmailLink, test, uniqueEmail } from "./fixtures";
import { collectProblems } from "./layout";

const MAX_TABS = 60;

/** Fare kullanmadan, yalnızca Tab ile öğeye ulaşır. */
async function tabTo(page: Page, target: Locator) {
  await expect(target).toBeVisible();
  for (let step = 0; step < MAX_TABS; step++) {
    if (await target.evaluate((element) => element.matches(":focus"))) return;
    await page.keyboard.press("Tab");
  }
  throw new Error(`Klavyeyle ulaşılamadı: ${target}`);
}

async function press(page: Page, target: Locator, key = "Enter") {
  await tabTo(page, target);
  await page.keyboard.press(key);
}

async function type(page: Page, label: string, text: string) {
  await tabTo(page, page.getByLabel(label, { exact: true }));
  await page.keyboard.type(text);
}

const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
const heading = (page: Page, name: string) =>
  page.getByRole("heading", { level: 1, name });

test("yalnızca klavyeyle: kayıttan hesap silmeye kadar bütün akış", async ({
  page,
}) => {
  test.setTimeout(120_000);
  const problems = collectProblems(page);
  const email = uniqueEmail();
  const password = "Deneme-Sifre-1";
  let ownerId: string | undefined;

  try {
    // JavaScript yüklenmeden basılan form da çalışır; focus denetimi için beklenir.
    await page.goto("/kayit", { waitUntil: "networkidle" });
    await type(page, "E-posta", email);
    await type(page, "Şifre", password);
    await press(page, button(page, "Hesap oluştur"));
    await expect(heading(page, "E-postanı kontrol et")).toBeFocused();
    await page.goto((await readEmailLink(email)).path, {
      waitUntil: "networkidle",
    });
    await expect(page).toHaveURL("/panel");
    const { data } = await admin.auth.admin.listUsers({ perPage: 1000 });
    ownerId = data.users.find((user) => user.email === email)?.id;

    await press(
      page,
      page
        .getByRole("navigation", { name: "Ana menü" })
        .getByRole("link", { name: "Motosikletler" }),
    );
    await press(
      page,
      page.getByRole("link", { name: "İlk motosikletini ekle" }),
    );
    await expect(heading(page, "Motosiklet ekle")).toBeFocused();
    await press(page, page.getByLabel("Motosiklet", { exact: true }), "Space");
    await type(page, "Marka", "Örnek Marka");
    await type(page, "Model", "N250");
    await type(page, "Model yılı", "2019");
    await press(page, button(page, "Kaydet"));
    await expect(heading(page, "Örnek Marka N250")).toBeFocused();

    await press(page, page.getByRole("link", { name: /analiz/i }).last());
    await expect(heading(page, "Yeni analiz")).toBeFocused();
    await press(page, button(page, "Devam et"));
    await expect(heading(page, "Fotoğraf ekle")).toBeFocused();

    const chooser = page.waitForEvent("filechooser");
    await press(page, page.locator("input[type=file]"));
    await (
      await chooser
    ).setFiles({
      name: "foto.jpg",
      mimeType: "image/jpeg",
      buffer: await sharp({
        create: { width: 800, height: 600, channels: 3, background: "#7a8c94" },
      })
        .jpeg()
        .toBuffer(),
    });
    await expect(button(page, "Analizi başlat")).toBeEnabled();
    await press(page, button(page, "Analizi başlat"));
    await expect(heading(page, "Örnek Marka N250 raporu")).toBeFocused({
      timeout: 15_000,
    });
    await expect(page.getByText("Bu rapor ekspertiz değildir")).toBeVisible();

    await press(page, button(page, "Analizi sil"));
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("button", { name: "Vazgeç" })).toBeFocused();
    await press(page, dialog.getByRole("button", { name: "Analizi sil" }));
    await expect(page.getByText("Geçmişin boş")).toBeVisible();

    await press(
      page,
      page
        .getByRole("navigation", { name: "Ana menü" })
        .getByRole("link", { name: "Profil" }),
    );
    await expect(heading(page, "Profil")).toBeFocused();
    await press(page, button(page, "Hesabı sil"));
    await tabTo(page, dialog.getByLabel("Şifren", { exact: true }));
    await page.keyboard.type(password);
    await press(
      page,
      dialog.getByRole("button", { name: "Hesabımı kalıcı olarak sil" }),
    );
    await expect(page).toHaveURL("/?bildirim=hesap-silindi");
    expect(problems).toEqual([]);
  } finally {
    // Akış yarıda kalırsa test hesabı kalmasın; tamamlandıysa zaten silinmiştir.
    if (ownerId) await admin.auth.admin.deleteUser(ownerId);
  }
});
