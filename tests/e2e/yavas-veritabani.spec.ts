import type { Page } from "@playwright/test";

import {
  addMotorcycles,
  admin,
  expect,
  sampleMotorcycle,
  signIn,
  test,
} from "./fixtures";

// Bu dosya, veritabanı yanıtı geciktirilen ayrı sunucuda çalışır (playwright.config.ts).
const MAX_CLS = 0.1; // docs/PERFORMANS_VE_UX_HEDEFLERI.md

const viewports = [
  { width: 360, height: 740 },
  { width: 412, height: 823 }, // Lighthouse mobil profili
  { width: 1280, height: 800 },
];

type ShiftWindow = Window & { layoutShift: number };

/** Kaymaları toplar. Toplam, CLS'ye eşit veya ondan büyüktür; ölçü iyimser olmaz. */
async function recordLayoutShift(page: Page) {
  await page.addInitScript(() => {
    const target = window as unknown as ShiftWindow;
    target.layoutShift = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        target.layoutShift += (entry as unknown as { value: number }).value;
      }
    }).observe({ type: "layout-shift", buffered: true });
  });
}

for (const count of [0, 3, 20]) {
  test(`iskeletten içeriğe geçince sayfa kaymaz: ${count} kayıt`, async ({
    page,
    account,
  }) => {
    const motorcycleIds = await addMotorcycles(
      account,
      Array.from({ length: count }, () => sampleMotorcycle),
    );
    // Bir motosikletin tek taslağı olur (K-27); her analiz ayrı motosikletedir.
    if (count > 0) {
      await admin
        .from("analyses")
        .insert(
          motorcycleIds.map((motorcycle_id) => ({
            owner_id: account.id,
            motorcycle_id,
          })),
        )
        .throwOnError();
    }
    await signIn(page, account);
    await expect(page).toHaveURL("/panel");
    await recordLayoutShift(page);

    const loadingMotorcycles = "Motosikletlerin yükleniyor…";
    const loadingAnalyses = "Analizler yükleniyor…";
    for (const { path, loading, empty, items, shown = count } of [
      {
        path: "/panel",
        loading: loadingAnalyses,
        empty: "Henüz analizin yok",
        items: page.locator("main section > ul > li"),
        shown: Math.min(count, 5),
      },
      {
        path: "/analizler",
        loading: loadingAnalyses,
        empty: "Geçmişin boş",
        items: page.locator("main ul > li"),
      },
      {
        path: "/motosikletler",
        loading: loadingMotorcycles,
        empty: "Henüz motosikletin yok",
        items: page.locator("main ul > li"),
      },
      {
        path: "/analizler/yeni",
        loading: loadingMotorcycles,
        empty: "Kayıtlı motosikletin yok",
        items: page.getByRole("radio"),
      },
    ]) {
      for (const viewport of viewports) {
        await page.setViewportSize(viewport);
        await page.goto(path, { waitUntil: "commit" });
        // İskelet gerçekten çizildi; yoksa ölçüm bir şey kanıtlamaz.
        await expect(page.getByText(loading)).toBeVisible();
        if (count === 0) await expect(page.getByText(empty)).toBeVisible();
        else await expect(items).toHaveCount(shown);
        await page.waitForLoadState("networkidle");

        const shift = await page.evaluate(
          () => (window as unknown as ShiftWindow).layoutShift,
        );
        expect
          .soft(shift, `${path}, ${viewport.width} px`)
          .toBeLessThanOrEqual(MAX_CLS);
      }
    }
  });
}
