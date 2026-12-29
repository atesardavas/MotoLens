import type { Page } from "@playwright/test";

import {
  addReport,
  admin,
  expect,
  signIn,
  signedInTest,
  test as anonymousTest,
} from "./fixtures";

const MAX_JS_KB = 170; // docs/PERFORMANS_VE_UX_HEDEFLERI.md

/** Sayfa açılırken ağdan inen JavaScript (sıkıştırılmış); önceden indirilenler dahil. */
async function measureScripts(page: Page, path: string): Promise<number> {
  const session = await page.context().newCDPSession(page);
  await session.send("Network.enable");
  await session.send("Network.setCacheDisabled", { cacheDisabled: true });
  const scripts = new Set<string>();
  let bytes = 0;
  session.on("Network.responseReceived", ({ requestId, type }) => {
    if (type === "Script") scripts.add(requestId);
  });
  session.on("Network.loadingFinished", ({ requestId, encodedDataLength }) => {
    if (scripts.has(requestId)) bytes += encodedDataLength;
  });
  await page.goto(path, { waitUntil: "networkidle" });
  await session.detach();
  return bytes / 1024;
}

async function expectWithinBudget(page: Page, paths: string[]) {
  for (const path of paths) {
    const size = await measureScripts(page, path);
    // Yönlendirildiyse başka sayfa ölçülmüştür.
    const { pathname, search } = new URL(page.url());
    expect.soft(`${pathname}${search}`).toBe(path);
    // 0 ise ölçüm çalışmamıştır.
    expect.soft(size, `${path} (KB)`).toBeGreaterThan(50);
    expect.soft(size, `${path} (KB)`).toBeLessThanOrEqual(MAX_JS_KB);
  }
}

anonymousTest("herkese açık sayfalar JS bütçesini aşmaz", async ({ page }) => {
  await expectWithinBudget(page, [
    "/",
    "/ornek-rapor",
    "/rehber",
    "/hakkinda",
    "/gizlilik",
    "/giris",
    "/kayit",
    "/sifremi-unuttum",
    "/dogrulama-gonder",
  ]);
});

anonymousTest(
  "yönetim sayfaları JS bütçesini aşmaz",
  async ({ page, account }) => {
    await admin.auth.admin.updateUserById(account.id, {
      app_metadata: { role: "admin" },
    });
    await signIn(page, account);
    await expect(page).toHaveURL("/panel");
    await expectWithinBudget(page, ["/yonetim", "/yonetim/kullanicilar"]);
  },
);

signedInTest(
  "kişisel sayfalar JS bütçesini aşmaz",
  async ({ page, session }) => {
    const { id, path, motorcycleId } = await addReport(session.account);
    const other = await addReport(session.account);
    const { data: draft } = await admin
      .from("analyses")
      .insert({ owner_id: session.account.id, motorcycle_id: motorcycleId })
      .select("id")
      .single()
      .throwOnError();
    await expectWithinBudget(page, [
      "/panel",
      "/analizler",
      "/analizler/yeni",
      "/analizler/karsilastir",
      `/analizler/karsilastir?ilk=${id}&ikinci=${other.id}`,
      path,
      `/analizler/${draft.id}`,
      "/motosikletler",
      "/motosikletler/yeni",
      `/motosikletler/${motorcycleId}`,
      `/motosikletler/${motorcycleId}/duzenle`,
      "/profil",
    ]);
  },
);
