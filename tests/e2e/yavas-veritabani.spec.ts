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

type ShiftWindow = Window & { layoutShift: number; mainPaint: number };

/** Ana içeriğin son boyanma anını (LCP) ve kaymaları toplar. Toplam, CLS'ye eşit veya ondan büyüktür; ölçü iyimser olmaz. */
async function recordPaint(page: Page) {
  await page.addInitScript(() => {
    const target = window as unknown as ShiftWindow;
    target.layoutShift = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        target.layoutShift += (entry as unknown as { value: number }).value;
      }
    }).observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver((list) => {
      target.mainPaint = list.getEntries().at(-1)?.startTime ?? 0;
    }).observe({ type: "largest-contentful-paint", buffered: true });
  });
}

for (const count of [0, 1, 3, 20]) {
  test(`iskeletten içeriğe geçince sayfa kaymaz, başlık beklemez: ${count} kayıt`, async ({
    page,
    account,
  }) => {
    test.setTimeout(60_000);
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
    await recordPaint(page);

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
      {
        // Kayıt sayısından etkilenmez; formun gelmesi beklenir.
        path: "/profil",
        loading: "Profil yükleniyor…",
        empty: "Görünen ad",
        items: page.getByRole("button", { name: "Profili kaydet" }),
        shown: 1,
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

        const { shift, mainPaint } = await page.evaluate(() => {
          const { layoutShift, mainPaint } = window as unknown as ShiftWindow;
          const [entry] = performance.getEntriesByType(
            "navigation",
          ) as PerformanceNavigationTiming[];
          return {
            shift: layoutShift,
            mainPaint: mainPaint - entry.responseStart,
          };
        });
        // Başlık iskeletle birlikte gelir; ana içerik veritabanını (1 sn) beklemez.
        // Boş hesapta en büyük metin, sorgudan sonra gelen boş durum mesajıdır.
        if (count > 0) {
          expect
            .soft(mainPaint, `${path}, ${viewport.width} px, ana içerik (ms)`)
            .toBeLessThan(1_000);
        }
        expect
          .soft(shift, `${path}, ${viewport.width} px`)
          .toBeLessThanOrEqual(MAX_CLS);
      }
    }
  });
}

test("yönetici sayfalarında iskeletten içeriğe geçince sayfa kaymaz", async ({
  page,
  account,
}) => {
  test.setTimeout(60_000);
  await admin.auth.admin.updateUserById(account.id, {
    app_metadata: { role: "admin" },
  });
  await signIn(page, account);
  await expect(page).toHaveURL("/panel");
  await recordPaint(page);
  for (const { path, loading, content } of [
    {
      path: "/yonetim",
      loading: "Sayılar yükleniyor…",
      content: page.getByRole("definition").first(),
    },
    {
      path: "/yonetim/kullanicilar",
      loading: "Kullanıcılar yükleniyor…",
      content: page.getByText(account.email),
    },
    {
      path: "/profil",
      loading: "Profil yükleniyor…",
      content: page.getByRole("link", { name: "Yönetim paneli" }),
    },
  ]) {
    for (const viewport of viewports) {
      await page.setViewportSize(viewport);
      await page.goto(path, { waitUntil: "commit" });
      await expect(page.getByText(loading)).toBeVisible();
      await expect(content).toBeVisible();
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
