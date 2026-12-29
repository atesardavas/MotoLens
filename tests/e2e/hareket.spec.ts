import type { Page } from "@playwright/test";

import {
  addReport,
  expect,
  signedInTest,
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
      page.getByRole("link", { name: "Hesap oluştur" }),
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
        if (event.animationName === "arrive") {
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

signedInTest.describe("hareketi azalt", () => {
  signedInTest.use({ contextOptions: { reducedMotion: "reduce" } });

  signedInTest(
    "hiçbir şey oynamaz, içerik yerinde ve eksiksizdir",
    async ({ page, session }) => {
      const { path } = await addReport(session.account);
      for (const target of ["/", "/panel", path]) {
        await page.goto(target, { waitUntil: "domcontentloaded" });
        expect(
          await page.evaluate(() => document.getAnimations().length),
          target,
        ).toBe(0);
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
