import { expect, test, type Page } from "@playwright/test";

async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

test("başlangıç sayfası Türkçe açılır, taşmaz ve tarayıcı hatası üretmez", async ({
  page,
}) => {
  const problems: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") problems.push(message.text());
  });
  page.on("pageerror", (error) => problems.push(error.message));

  await page.goto("/", { waitUntil: "networkidle" });

  await expect(page.locator("html")).toHaveAttribute("lang", "tr");
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "İlan fotoğrafı neyi gösteriyor, neyi göstermiyor?",
    }),
  ).toBeVisible();
  await expectNoHorizontalOverflow(page);
  expect(problems).toEqual([]);
});

test("olmayan adres 404 döner ve klavyeyle ana sayfaya götürür", async ({
  page,
}) => {
  const response = await page.goto("/boyle-bir-sayfa-yok");

  expect(response?.status()).toBe(404);
  await expect(
    page.getByRole("heading", { level: 1, name: "Sayfa bulunamadı" }),
  ).toBeVisible();
  await expectNoHorizontalOverflow(page);

  await page.keyboard.press("Tab");
  const homeLink = page.getByRole("link", { name: "Ana sayfaya dön" });
  await expect(homeLink).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/");
});

test("güvenlik başlıkları yanıtta bulunur, sunucu yazılımı gizlenir", async ({
  request,
}) => {
  for (const path of ["/", "/boyle-bir-sayfa-yok"]) {
    const headers = (await request.get(path)).headers();

    expect(headers["content-security-policy"]).toContain(
      "frame-ancestors 'none'",
    );
    expect(headers["content-security-policy"]).not.toContain("unsafe-eval");
    expect(headers["content-security-policy"]).toMatch(
      /script-src 'self' 'nonce-[\w+/=]+' 'strict-dynamic';/,
    );
    expect(headers["strict-transport-security"]).toContain("max-age=");
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["permissions-policy"]).toContain("geolocation=()");
    expect(headers["x-powered-by"]).toBeUndefined();
  }
});

test("sayfaya sokulan satır içi script çalışmaz (K-19)", async ({ page }) => {
  await page.route("/giris", async (route) => {
    const response = await route.fetch();
    const injected =
      '<script>window.sokulan = 1</script><img src="/yok" alt="" onerror="window.sokulan = 1">';
    await route.fulfill({
      response,
      body: (await response.text()).replace("</main>", `${injected}</main>`),
    });
  });
  const blocked: string[] = [];
  page.on("console", (message) => {
    if (message.text().includes("Content Security Policy")) {
      blocked.push(message.text());
    }
  });
  await page.goto("/giris", { waitUntil: "networkidle" });
  expect(await page.evaluate(() => "sokulan" in window)).toBe(false);
  expect(blocked).toHaveLength(2);
});

test("ana ekrana ekleme bilgisi ve ikonlar oturumsuz açılır, service worker yoktur", async ({
  page,
}) => {
  await page.goto("/");
  const href = await page.locator("link[rel=manifest]").getAttribute("href");
  const response = await page.request.get(href ?? "");
  expect(response.ok()).toBe(true);
  expect(response.headers()["x-content-type-options"]).toBe("nosniff");

  const manifest = (await response.json()) as { icons: { src: string }[] };
  const appleIcon = await page
    .locator("link[rel=apple-touch-icon]")
    .getAttribute("href");
  for (const src of [...manifest.icons.map((icon) => icon.src), appleIcon]) {
    const icon = await page.request.get(src ?? "");
    expect(icon.headers()["content-type"], src ?? "").toBe("image/png");
  }
  // Çevrimdışı önbellek yok: rapor ve fotoğraf cihazda saklanmaz (T-15).
  expect(
    await page.evaluate(async () => {
      const workers = await navigator.serviceWorker.getRegistrations();
      return workers.length;
    }),
  ).toBe(0);
});

test("gizlilik sayfasına alt bilgiden gidilir", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await page
    .getByRole("contentinfo")
    .getByRole("link", { name: "Gizlilik" })
    .click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Gizlilik" }),
  ).toBeFocused();
});
