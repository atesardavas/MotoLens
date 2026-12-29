import type { Page } from "@playwright/test";

import {
  addReport,
  expect,
  signedInTest,
  signIn,
  test as anonymousTest,
} from "./fixtures";

const MAX_MOTION_MS = 5_000; // WCAG 2.2.2; K-62

/** Zamana bağlı hareketler. Kaydırmaya bağlı olanlar kendiliğinden oynamaz. */
const listMotion = (page: Page) =>
  page.evaluate(() =>
    document
      .getAnimations()
      .filter(
        (animation): animation is CSSAnimation =>
          animation instanceof CSSAnimation &&
          animation.timeline instanceof DocumentTimeline,
      )
      .map((animation) => ({
        name: animation.animationName,
        end: Number(animation.effect?.getComputedTiming().endTime),
      })),
  );

anonymousTest(
  "ana sayfa: motosiklet gelir, başlık beklemez, hareket kendiliğinden biter",
  async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const motion = await listMotion(page);
    const names = motion.map(({ name }) => name);
    expect(names).toContain("ride-in");
    expect(names).toContain("wheel-spin");
    expect(names).toContain("beam-sweep");
    for (const { name, end } of motion) {
      expect(end, name).toBeLessThanOrEqual(MAX_MOTION_MS);
    }
    // Ana başlık ve düğme hiçbir hareketin içinde değildir.
    for (const element of [
      page.getByRole("heading", { level: 1 }),
      // Sayfanın sonunda aynı bağlantı yinelenir; ilk ekrandaki denetlenir.
      page.getByRole("link", { name: "Hesap oluştur" }).first(),
    ]) {
      expect(
        await element.evaluate((node) =>
          document
            .getAnimations()
            .some((animation) =>
              (animation.effect as KeyframeEffect).target?.contains(node),
            ),
        ),
      ).toBe(false);
    }
  },
);

signedInTest(
  "bölüm değişince içerik gelir, menüdeki ışık yeni bölüme kayar",
  async ({ page }) => {
    await page.goto("/panel", { waitUntil: "networkidle" });
    const tab = () =>
      page
        .locator(".tab-bar")
        .evaluate((bar) => getComputedStyle(bar).getPropertyValue("--tab"));
    expect(await tab()).toBe("0");
    // Hareket kısa sürer; başladığı an yazılır.
    await page.evaluate(() => {
      document.addEventListener("animationstart", (event) => {
        if (event.animationName === "page-in") {
          document.documentElement.dataset.arrived = "evet";
        }
      });
    });
    await page.getByRole("link", { name: "Profil" }).click();
    await expect(
      page.getByRole("heading", { level: 1, name: "Profil" }),
    ).toBeFocused();
    await expect(page.locator("html")).toHaveAttribute("data-arrived", "evet");
    expect(await tab()).toBe("3");
  },
);

anonymousTest.describe("hareketi azalt", () => {
  anonymousTest.use({ contextOptions: { reducedMotion: "reduce" } });

  anonymousTest(
    "hiçbir şey oynamaz, içerik yerinde ve eksiksizdir",
    async ({ page, account }) => {
      const { path } = await addReport(account);
      await signIn(page, account);
      await expect(page).toHaveURL("/panel");
      for (const target of ["/", "/panel", path]) {
        await page.goto(target, { waitUntil: "domcontentloaded" });
        expect(
          await page.evaluate(() => document.getAnimations().length),
          target,
        ).toBe(0);
      }
      // Son açılan sayfa rapordur; uyarı, sonuç ve sınırlar hareketsiz de okunur.
      for (const text of [
        "Bu rapor ekspertiz değildir",
        "Orta risk",
        "Motorun iç mekanik durumu",
      ]) {
        await expect(
          page.getByText(text, { exact: true }).first(),
        ).toBeVisible();
      }
      await page.goto("/");
      for (const mark of ["1", "5", "A", "C"]) {
        await expect(
          page.locator(".pin").filter({ hasText: mark }),
        ).toBeVisible();
      }
      await expect(page.locator(".night")).toBeHidden();
    },
  );
});
