import { randomUUID } from "node:crypto";

import {
  addMotorcycles,
  addReport,
  admin,
  expect,
  sampleMotorcycle,
  signIn,
  test,
  type Account,
} from "./fixtures";
import type { Page } from "@playwright/test";

async function open(page: Page, account: Account, path: string) {
  await signIn(page, account, `/giris?next=${encodeURIComponent(path)}`);
  await expect(page).toHaveURL(path);
}

test("kişisel sayfa ve API oturumsuz açılmaz; ara katmanı atlatma başlığı işe yaramaz", async ({
  request,
}) => {
  const id = randomUUID();
  const bypass = {
    "x-middleware-subrequest": Array(5).fill("src/proxy").join(":"),
  };
  for (const headers of [{}, bypass]) {
    for (const path of [
      "/panel",
      "/profil",
      "/motosikletler",
      `/motosikletler/${id}`,
      "/analizler",
      `/analizler/${id}`,
      `/analizler/karsilastir?ilk=${id}`,
    ]) {
      const response = await request.get(path, { headers, maxRedirects: 0 });
      expect.soft(response.status(), path).toBe(307);
      expect.soft(response.headers().location, path).toMatch(/^\/giris\?/);
    }
    for (const path of ["status", `images/${id}`]) {
      const response = await request.get(`/api/analyses/${id}/${path}`, {
        headers,
      });
      expect.soft(response.status(), path).toBe(401);
    }
  }
});

test("yönetici sayfası dışarıya 404 verir; sunucu dosyaları dışarıdan okunmaz", async ({
  request,
}) => {
  for (const path of [
    "/admin",
    "/yonetim",
    "/yonetim/kullanicilar",
    "/api/admin",
    "/.env",
    "/.env.local",
    "/.git/config",
    "/package.json",
    "/..%2f..%2fpackage.json",
    "/_next/static/..%2f..%2fpackage.json",
  ]) {
    const response = await request.get(path);
    expect.soft(response.status(), path).toBeGreaterThanOrEqual(400);
    expect.soft(await response.text(), path).not.toContain('"dependencies"');
  }
});

test("başka siteden gönderilen form isteği reddedilir (CSRF)", async ({
  page,
  account,
}) => {
  const [id] = await addMotorcycles(account);
  await open(page, account, `/motosikletler/${id}`);
  let status = 0;
  await page.route("**/motosikletler/**", async (route) => {
    if (route.request().method() !== "POST") return route.fallback();
    const response = await route.fetch({
      headers: {
        ...route.request().headers(),
        origin: "https://kotu-site.example",
      },
    });
    status = response.status();
    await route.fulfill({ response });
  });
  await page.getByRole("button", { name: "Motosikleti sil" }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Motosikleti sil" })
    .click();
  await expect.poll(() => status).toBeGreaterThanOrEqual(400);
  const { data } = await admin.from("motorcycles").select("id").eq("id", id);
  expect(data).toHaveLength(1);
});

test("kayda yazılan kod ve SQL parçası yalnızca metin olarak görünür", async ({
  page,
  account,
}) => {
  const make = `<img src=x onerror="window.sizdi=1">`;
  const model = `'; drop table motorcycles;--`;
  const notes = `<script>window.sizdi=1</script>{{7*7}}`;
  const { id, path } = await addReport(account, undefined, 1, {
    ...sampleMotorcycle,
    make,
    model,
    notes,
  });
  await addReport(account, undefined, 1);
  await open(page, account, "/motosikletler");
  await expect(page.getByText(`${make} ${model}`)).toBeVisible();
  const { data } = await admin
    .from("analyses")
    .select("motorcycle_id")
    .eq("id", id)
    .single()
    .throwOnError();
  for (const target of [
    `/motosikletler/${data.motorcycle_id}`,
    `/motosikletler/${data.motorcycle_id}/duzenle`,
    "/panel",
    "/analizler",
    path,
    `/analizler/karsilastir?ilk=${id}`,
  ]) {
    await page.goto(target, { waitUntil: "networkidle" });
    expect
      .soft(await page.evaluate(() => "sizdi" in window), target)
      .toBe(false);
    await expect.soft(page.locator('img[src="x"]')).toHaveCount(0);
  }
  await page.goto(`/motosikletler/${data.motorcycle_id}`);
  await expect(page.getByText(notes)).toBeVisible();
});

test("adres satırındaki kod çalışmaz, bozuk değer sunucu hatası vermez", async ({
  page,
  account,
}) => {
  await open(page, account, "/panel");
  const attack = encodeURIComponent(
    `"><script>window.sizdi=1</script>' or 1=1--`,
  );
  for (const target of [
    `/analizler?sayfa=${attack}&bildirim=${attack}`,
    `/analizler?sayfa=-1`,
    `/analizler/${attack}`,
    `/analizler/karsilastir?ilk=${attack}&ikinci=${attack}`,
    `/analizler/yeni?motosiklet=${attack}`,
    `/motosikletler/${attack}`,
    `/motosikletler?sayfa=99999999999`,
  ]) {
    const response = await page.goto(target);
    expect.soft(response?.status(), target).toBeLessThan(500);
    expect
      .soft(await page.evaluate(() => "sizdi" in window), target)
      .toBe(false);
  }
});
