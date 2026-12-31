import type { Page } from "@playwright/test";

import { expect, signedInTest, test as anonymousTest } from "./fixtures";
import { collectProblems } from "./layout";

const html = (page: Page) => page.locator("html");
const background = (page: Page) =>
  page.evaluate(() => getComputedStyle(document.body).backgroundColor);
const menuButton = (page: Page) =>
  page.getByRole("button", { name: "Menü", exact: true });
const siteMenu = (page: Page) =>
  page.getByRole("navigation", { name: "Site menüsü" });

/** Telefonda tema düğmesi yalnızca üç çizgi menüdedir; menü her genişlikte vardır. */
async function switchTheme(page: Page, name: string) {
  if (!(await siteMenu(page).isVisible())) await menuButton(page).click();
  await siteMenu(page).getByRole("button", { name }).click();
}

anonymousTest(
  "tema seçimi yenilenince ve başka sayfada korunur, sunucudan doğru gelir",
  async ({ page, context }) => {
    const problems = collectProblems(page);
    await page.goto("/hakkinda");
    await expect(html(page)).not.toHaveAttribute("data-theme");
    const light = await background(page);

    await switchTheme(page, "Karanlık temaya geç");
    await expect(html(page)).toHaveAttribute("data-theme", "karanlik");
    const dark = await background(page);
    expect(dark).not.toBe(light);

    await page.reload();
    expect(await background(page)).toBe(dark);
    await page.goto("/giris");
    expect(await background(page)).toBe(dark);
    // İlk yanıtta yazılı olduğu için yanlış tema hiç boyanmaz.
    const source = await (await context.request.get("/rehber")).text();
    expect(source).toMatch(/<html[^>]*data-theme="karanlik"/);
    expect(source.match(/<meta name="theme-color"/g)).toHaveLength(1);

    await switchTheme(page, "Açık temaya geç");
    await expect(html(page)).toHaveAttribute("data-theme", "acik");
    expect(await background(page)).toBe(light);
    expect(problems).toEqual([]);
  },
);

anonymousTest.describe("cihaz karanlık temadayken", () => {
  anonymousTest.use({ colorScheme: "dark" });

  anonymousTest(
    "seçim yoksa cihaza uyar; açık seçilince açık kalır",
    async ({ page }) => {
      await page.goto("/giris");
      const dark = await background(page);
      await switchTheme(page, "Açık temaya geç");
      await expect(html(page)).toHaveAttribute("data-theme", "acik");
      expect(await background(page)).not.toBe(dark);
      expect(
        await page.evaluate(
          () => getComputedStyle(document.documentElement).colorScheme,
        ),
      ).toBe("light");
      await page.reload();
      expect(await background(page)).not.toBe(dark);
    },
  );
});

anonymousTest(
  "tema çerezindeki bilinmeyen değer yok sayılır",
  async ({ request }) => {
    for (const value of ["dark", "%22%3E%3Cscript%3Ealert(1)%3C%2Fscript%3E"]) {
      const response = await request.get("/hakkinda", {
        headers: { cookie: `tema=${value}` },
      });
      expect(response.status()).toBe(200);
      const source = await response.text();
      expect(source).not.toContain("data-theme=");
      expect(source).not.toContain("alert(1)");
    }
  },
);

anonymousTest(
  "üç çizgi menü klavyeyle açılır, Esc ile kapanır, focus düğmeye döner",
  async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto("/");
    await expect(siteMenu(page)).toBeHidden();
    await menuButton(page).focus();
    await page.keyboard.press("Enter");
    await expect(siteMenu(page)).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(
      page.getByRole("button", { name: "Menüyü kapat" }),
    ).toBeFocused();
    const small = await siteMenu(page)
      .locator("a, button")
      .evaluateAll((elements) =>
        elements
          .filter((element) => element.getBoundingClientRect().height < 44)
          .map((element) => element.textContent),
      );
    expect(small).toEqual([]);

    await page.keyboard.press("Escape");
    await expect(siteMenu(page)).toBeHidden();
    await expect(menuButton(page)).toBeFocused();
  },
);

anonymousTest(
  "ziyaretçi menüden tanıtım sayfalarına gider, menü kapanır",
  async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto("/", { waitUntil: "networkidle" });
    for (const [link, title] of [
      ["Örnek rapor", "Örnek rapor"],
      ["Alım rehberi", "İkinci el motosiklet alma rehberi"],
      ["Hakkında", "Motolens hakkında"],
    ]) {
      await menuButton(page).click();
      await siteMenu(page).getByRole("link", { name: link }).click();
      await expect(
        page.getByRole("heading", { level: 1, name: title }),
      ).toBeFocused();
      await expect(siteMenu(page)).toBeHidden();
    }
  },
);

anonymousTest.describe("JavaScript kapalıyken", () => {
  anonymousTest.use({ javaScriptEnabled: false });

  anonymousTest("menü ve sorular yine açılır", async ({ page }) => {
    await page.goto("/");
    await menuButton(page).click();
    await expect(siteMenu(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await page.getByText("Ücretli mi?").click();
    await expect(page.getByText("ödeme almaz")).toBeVisible();
  });
});

anonymousTest(
  "terim listelerinde dt ve dd yalnızca dl'nin veya onun grubunun içindedir",
  async ({ page }) => {
    for (const path of ["/", "/ornek-rapor", "/rehber", "/hakkinda"]) {
      await page.goto(path);
      const misplaced = await page.evaluate(() => [
        ...[...document.querySelectorAll("dt, dd")]
          .filter((item) => !item.matches("dl > *, dl > div > *"))
          .map((item) => item.textContent),
        ...[...document.querySelectorAll("dl > div > :not(dt, dd)")].map(
          (item) => item.outerHTML.slice(0, 80),
        ),
      ]);
      expect(misplaced, path).toEqual([]);
    }
  },
);

anonymousTest("örnek rapor örnek olduğunu yazar", async ({ page }) => {
  await page.goto("/ornek-rapor");
  await expect(page.getByText("uydurmadır")).toBeVisible();
  await expect(page.getByText("Bu rapor ekspertiz değildir")).toBeVisible();
  await expect(page.locator("main img")).toHaveCount(0);
});

signedInTest(
  "uygulamada telefonda alt menü kalır, çıkış üç çizgi menüdedir",
  async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto("/panel");
    await expect(
      page
        .getByRole("navigation", { name: "Ana menü" })
        .getByRole("link", { name: "Motosikletler" }),
    ).toBeVisible();
    await menuButton(page).click();
    await expect(
      siteMenu(page).getByRole("button", { name: "Karanlık temaya geç" }),
    ).toBeVisible();
    await siteMenu(page).getByRole("button", { name: "Çıkış yap" }).click();
    await expect(page.getByText("Çıkış yapıldı")).toBeVisible();
  },
);
