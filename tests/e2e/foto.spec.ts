import type { Page } from "@playwright/test";
import sharp from "sharp";

import {
  addMotorcycles,
  admin,
  createAccount,
  deleteAccount,
  expect,
  signIn,
  test,
  type Account,
} from "./fixtures";
import { collectProblems, expectSoundLayout } from "./layout";

const IMAGES_API = "**/api/analyses/*/images";

const photo = async (name: string, width = 1600, height = 1200) => ({
  name,
  mimeType: "image/jpeg",
  buffer: await sharp({
    create: { width, height, channels: 3, background: "#7a8c94" },
  })
    .jpeg()
    .toBuffer(),
});

const heading = (page: Page) =>
  page.getByRole("heading", { level: 1, name: "Fotoğraf ekle" });
const picker = (page: Page) => page.locator("input[type=file]");
const tiles = (page: Page) => page.locator("main ul > li:has(.aspect-4\\/3)");
const count = (page: Page, value: number) =>
  expect(
    page.getByRole("heading", { name: `Fotoğrafların (${value}/6)` }),
  ).toBeVisible();

async function createDraft(account: Account): Promise<string> {
  const [motorcycleId] = await addMotorcycles(account);
  const { data } = await admin
    .from("analyses")
    .insert({ owner_id: account.id, motorcycle_id: motorcycleId })
    .select("id")
    .single()
    .throwOnError();
  return data.id;
}

async function openDraft(page: Page, account: Account): Promise<string> {
  const id = await createDraft(account);
  const path = `/analizler/${id}`;
  await signIn(page, account, `/giris?next=${encodeURIComponent(path)}`);
  await expect(heading(page)).toBeVisible();
  return id;
}

const readImages = async (analysisId: string) =>
  (
    await admin
      .from("analysis_images")
      .select("id, storage_path, preview_path")
      .eq("analysis_id", analysisId)
      .throwOnError()
  ).data;

test("motosiklet seç, fotoğraf ekle, sil; taslak kaldığı yerden açılır", async ({
  page,
  account,
}) => {
  const problems = collectProblems(page);
  await addMotorcycles(account);
  await signIn(page, account, "/giris?next=/analizler/yeni");
  await page.getByLabel("Örnek Marka N250").check();
  await page.getByRole("button", { name: "Devam et" }).click();
  await expect(heading(page)).toBeFocused();
  const draftUrl = page.url();

  // Bilgi, yüklemeden önce görünür (K-05).
  await expect(page.getByText("yapay zekâ servisine gönderilir")).toBeVisible();
  await expect(
    page.getByText(
      "Google’a gönderilir; yalnızca kendi çektiğin veya izinli olanları seç",
    ),
  ).toBeInViewport();
  await expect(page.getByText("en fazla 8 MB")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Analizi başlat" }),
  ).toHaveAccessibleDescription("Önce en az bir fotoğraf ekle.");
  await expectSoundLayout(page);

  await picker(page).setInputFiles([
    await photo("buyuk.jpg", 4000, 3000),
    await photo("dik.jpg", 900, 1600),
  ]);
  await count(page, 2);
  await expect(page.getByRole("status")).toContainText("2 fotoğraf eklendi.");
  for (const image of await page.locator("main li img").all()) {
    await expect
      .poll(() => image.evaluate((node: HTMLImageElement) => node.naturalWidth))
      .toBeGreaterThan(0);
    expect(await image.getAttribute("src")).toContain("/object/sign/");
  }
  await expectSoundLayout(page);

  // Kaynak 4000 pikseldi; saklanan dosya küçültülmüştür.
  const id = draftUrl.split("/").at(-1) ?? "";
  for (const { storage_path } of await readImages(id)) {
    const { data } = await admin.storage
      .from("analysis-images")
      .download(storage_path);
    const { width, height } = await sharp(
      Buffer.from((await data?.arrayBuffer()) ?? new ArrayBuffer(0)),
    ).metadata();
    expect(Math.max(width, height)).toBeLessThanOrEqual(2048);
  }

  // Aynı motosiklet yeniden seçilince aynı taslak açılır (K-27).
  await page.goto("/analizler/yeni");
  await page.getByLabel("Örnek Marka N250").check();
  await page.getByRole("button", { name: "Devam et" }).click();
  await expect(page).toHaveURL(draftUrl);
  await count(page, 2);

  await page.getByRole("button", { name: "1. fotoğrafı sil" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("button", { name: "Vazgeç" })).toBeFocused();
  await expect(dialog.locator("[data-slot=alert]")).toHaveCount(0);
  await dialog.getByRole("button", { name: "Fotoğrafı sil" }).click();
  await count(page, 1);
  await expect(
    page.getByRole("heading", { name: "Fotoğrafların (1/6)" }),
  ).toBeFocused();
  await page.reload();
  await count(page, 1);
  expect(problems).toEqual([]);
});

test("uygun olmayan dosya nedeniyle reddedilir, diğerleri yüklenir", async ({
  page,
  account,
}) => {
  const id = await openDraft(page, account);
  const small = await photo("a.jpg", 300, 200);
  await picker(page).setInputFiles([
    { name: "animasyon.gif", mimeType: "image/gif", buffer: Buffer.from("G") },
    {
      name: "dev.jpg",
      mimeType: "image/jpeg",
      buffer: Buffer.alloc(8 * 1024 * 1024 + 1),
    },
    ...Array.from({ length: 7 }, (_, index) => ({
      ...small,
      name: `foto-${index + 1}.jpg`,
    })),
  ]);
  const alert = page.locator("main [role=alert]");
  await expect(alert).toContainText("3 dosya eklenmedi");
  await expect(alert).toContainText("animasyon.gif: Bu dosya türü");
  await expect(alert).toContainText("dev.jpg: Dosya 8 MB'tan büyük");
  await expect(alert).toContainText("foto-7.jpg: En fazla 6 fotoğraf");
  await count(page, 6);
  await expect(picker(page)).toBeDisabled();
  await expect(page.getByText("6 fotoğraf sınırına ulaştın")).toBeVisible();
  await expectSoundLayout(page);
  expect(await readImages(id)).toHaveLength(6);
});

test("bozuk dosya açıklanır; bağlantı hatasında yalnızca o dosya yeniden denenir", async ({
  page,
  account,
}) => {
  const id = await openDraft(page, account);
  // İlk istek sunucuya ulaşır ama yanıtı yolda kaybolur.
  let requests = 0;
  await page.route(IMAGES_API, async (route) => {
    if (++requests > 1) return route.continue();
    await route.fetch();
    await route.abort("connectionreset");
  });
  await picker(page).setInputFiles([
    await photo("bir.jpg"),
    { name: "bozuk.jpg", mimeType: "image/jpeg", buffer: Buffer.from("x") },
    await photo("iki.jpg"),
  ]);
  await count(page, 1);
  const broken = tiles(page).filter({ hasText: "bozuk.jpg" });
  await expect(broken).toContainText("Fotoğraf açılamadı");
  await expect(broken.getByRole("button", { name: "Tekrar dene" })).toHaveCount(
    0,
  );
  // İki dosya paralel küçülür; hangisinin isteğinin önce gittiği değişebilir.
  const cut = tiles(page).filter({ hasText: "Bağlantı kesildi" });
  await expect(cut).toHaveCount(1);
  await expectSoundLayout(page);

  await cut.getByRole("button", { name: "Tekrar dene" }).click();
  await count(page, 2);
  await broken.getByRole("button", { name: "Kaldır" }).click();
  await expect(tiles(page)).toHaveCount(2);
  // Yanıtı kaybolan fotoğraf iki kez kaydedilmedi.
  expect(await readImages(id)).toHaveLength(2);
});

test("süren yükleme iptal edilir, diğeri etkilenmez", async ({
  page,
  account,
}) => {
  const id = await openDraft(page, account);
  // Yavaş ağ: dosya gönderilirken iptale zaman kalır.
  const network = await page.context().newCDPSession(page);
  await network.send("Network.emulateNetworkConditions", {
    offline: false,
    latency: 0,
    downloadThroughput: -1,
    uploadThroughput: 60 * 1024,
  });
  const noise = await sharp({
    create: {
      width: 1600,
      height: 1200,
      channels: 3,
      background: "gray",
      noise: { type: "gaussian", mean: 128, sigma: 40 },
    },
  })
    .jpeg()
    .toBuffer();
  await picker(page).setInputFiles([
    { name: "iptal.jpg", mimeType: "image/jpeg", buffer: noise },
    await photo("kalan.jpg", 300, 200),
  ]);
  const tile = tiles(page).filter({ hasText: "iptal.jpg" });
  await expect(tile).toContainText(/Yükleniyor: %\d+/);
  await expect(tile.getByRole("progressbar")).toBeVisible();
  await tile.getByRole("button", { name: "İptal et" }).click();
  await expect(tile).toHaveCount(0);
  await count(page, 1);
  expect(await readImages(id)).toHaveLength(1);
});

/** Uygulama içi bağlantıyla çıkar; geri tuşu sayfayı Next.js önbelleğinden açar. */
async function goToPanel(page: Page) {
  await page
    .getByRole("navigation")
    .getByRole("link", { name: "Panel", exact: true })
    .filter({ visible: true })
    .click();
  await expect(page).toHaveURL("/panel");
  await expect(heading(page)).toHaveCount(0);
}

const imageLoaded = (page: Page) =>
  expect
    .poll(() =>
      page
        .locator("main li img")
        .evaluateAll((nodes) =>
          (nodes as HTMLImageElement[]).map((node) => node.naturalWidth > 0),
        ),
    )
    .not.toContain(false);

test("geri ve ileri tuşundan sonra eklenen fotoğraflar görünür", async ({
  page,
  account,
}) => {
  const problems = collectProblems(page);
  await openDraft(page, account);
  await picker(page).setInputFiles([
    await photo("bir.jpg", 300, 200),
    await photo("iki.jpg", 300, 200),
  ]);
  await count(page, 2);

  await goToPanel(page);
  await page.goBack();
  await count(page, 2);
  await expect(tiles(page)).toHaveCount(2);
  await expect(page.getByText("Henüz fotoğraf yok")).toHaveCount(0);
  await imageLoaded(page);

  // Geri dönülen sayfada yükleme sürer ve sonuç yine korunur.
  await picker(page).setInputFiles(await photo("uc.jpg", 300, 200));
  await count(page, 3);
  await goToPanel(page);
  await page.goBack();
  await count(page, 3);
  await page.goForward();
  await expect(page).toHaveURL("/panel");
  await page.goBack();
  await count(page, 3);
  await expect(tiles(page)).toHaveCount(3);
  expect(problems).toEqual([]);
});

test("geri tuşundan sonra silinen fotoğraf geri gelmez", async ({
  page,
  account,
}) => {
  const id = await openDraft(page, account);
  await picker(page).setInputFiles([
    await photo("bir.jpg", 300, 200),
    await photo("iki.jpg", 300, 200),
  ]);
  await count(page, 2);
  await page.reload(); // İki fotoğraf artık sunucunun ilk listesindedir.
  await count(page, 2);

  await page.getByRole("button", { name: "1. fotoğrafı sil" }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Fotoğrafı sil" })
    .click();
  await count(page, 1);
  const [kept] = await readImages(id);

  // Eski listenin bir an bile çizilmediği, her çizimde kaydedilerek görülür.
  await page.evaluate(() => {
    const seen: string[] = [];
    Object.assign(window, { seenCounts: seen });
    new MutationObserver(() => {
      const text = document.querySelector("main h2")?.textContent ?? "";
      if (text.startsWith("Fotoğrafların") && seen.at(-1) !== text) {
        seen.push(text);
      }
    }).observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    });
  });
  await goToPanel(page);
  await page.goBack();
  await count(page, 1);
  await expect(tiles(page)).toHaveCount(1);
  await imageLoaded(page);
  await expect(page.locator("main li img")).toHaveAttribute(
    "src",
    new RegExp(kept.preview_path),
  );
  await page.goForward();
  await expect(page).toHaveURL("/panel");
  await page.goBack();
  await count(page, 1);
  await expect(tiles(page)).toHaveCount(1);
  expect(
    await page.evaluate(
      () => (window as unknown as { seenCounts: string[] }).seenCounts,
    ),
  ).not.toContain("Fotoğrafların (2/6)");
});

test("geri dönülen sayfa yenilenirken yükleme kesilmez, önizleme titremez", async ({
  page,
  account,
}) => {
  const id = await openDraft(page, account);
  await picker(page).setInputFiles(await photo("bir.jpg", 300, 200));
  await count(page, 1);
  await goToPanel(page);

  let releaseList = () => {};
  const list = new Promise<void>((resolve) => (releaseList = resolve));
  await page.route(`**/analizler/${id}*`, async (route) => {
    await list;
    await route.continue();
  });
  let releaseUpload = () => {};
  const upload = new Promise<void>((resolve) => (releaseUpload = resolve));
  await page.route(IMAGES_API, async (route) => {
    await upload;
    await route.continue();
  });
  const refreshed = page.waitForRequest(`**/analizler/${id}*`);
  await page.goBack();
  await refreshed;
  await count(page, 1);
  await imageLoaded(page);
  const image = page.locator("main li img").first();
  const oldSrc = (await image.getAttribute("src")) ?? "";
  await picker(page).setInputFiles(await photo("iki.jpg", 300, 200));
  const uploading = tiles(page).filter({ hasText: "iki.jpg" });
  await expect(uploading.getByRole("progressbar")).toBeVisible();

  // Yeni liste yeni bir bağlantı getirir; o görsel inene kadar eskisi görünür.
  await page.waitForTimeout(1100); // Bağlantı saniyeye göre üretilir
  let releaseImage = () => {};
  const newImage = new Promise<void>((resolve) => (releaseImage = resolve));
  await page.route("**/object/sign/**", async (route) => {
    await newImage;
    await route.continue();
  });
  releaseList();
  await expect(image).not.toHaveAttribute("src", oldSrc);
  await expect(uploading.getByRole("progressbar")).toBeVisible();
  const { dominant } = await sharp(await image.screenshot()).stats();
  // Örnek fotoğrafın rengi #7a8c94'tür (sharp en yakın 16'lık aralığı verir).
  expect(Math.abs(dominant.r - 0x7a)).toBeLessThanOrEqual(16);
  expect(Math.abs(dominant.b - 0x94)).toBeLessThanOrEqual(16);

  releaseImage();
  releaseUpload();
  await count(page, 2);
  await expect(tiles(page)).toHaveCount(2);
  expect(await readImages(id)).toHaveLength(2);
});

test("geri tuşundan sonra başka yerde yapılan değişiklik de görünür", async ({
  page,
  account,
}) => {
  const id = await openDraft(page, account);
  await picker(page).setInputFiles([
    await photo("bir.jpg", 300, 200),
    await photo("iki.jpg", 300, 200),
  ]);
  await count(page, 2);
  await goToPanel(page);
  // İkinci sekme veya başka cihaz
  const [first] = await readImages(id);
  await admin
    .from("analysis_images")
    .delete()
    .eq("id", first.id)
    .throwOnError();
  await page.goBack();
  await count(page, 1);
  await expect(tiles(page)).toHaveCount(1);
});

test("bağlantı yokken geri dönülünce son görünen liste durur", async ({
  page,
  account,
}) => {
  await openDraft(page, account);
  await picker(page).setInputFiles(await photo("bir.jpg", 300, 200));
  await count(page, 1);
  await goToPanel(page);
  await page.context().setOffline(true);
  await page.goBack();
  await expect(heading(page)).toBeFocused();
  await page.waitForTimeout(500); // Yenileme denenseydi hata sayfası açılırdı
  await count(page, 1);
  await page.context().setOffline(false);
});

test("yüklenemeyen dosya yer kaplıyorsa onu kaldırması söylenir", async ({
  page,
  account,
}) => {
  await openDraft(page, account);
  const small = await photo("a.jpg", 300, 200);
  await picker(page).setInputFiles([
    ...Array.from({ length: 5 }, (_, index) => ({
      ...small,
      name: `foto-${index + 1}.jpg`,
    })),
    { name: "bozuk.jpg", mimeType: "image/jpeg", buffer: Buffer.from("x") },
  ]);
  await count(page, 5);
  const area = page.locator("label:has(input[type=file])");
  await expect(area).not.toContainText("6 fotoğraf sınırına ulaştın");
  await expect(area).not.toContainText("fotoğrafı sil");
  await expect(
    area.getByText(
      "Yüklenemeyen dosya da yer kaplıyor. Yer açmak için onu listeden kaldır.",
    ),
  ).toBeVisible();
  await expectSoundLayout(page);

  await tiles(page)
    .filter({ hasText: "bozuk.jpg" })
    .getByRole("button", { name: "Kaldır" })
    .click();
  await expect(picker(page)).toBeEnabled();

  // Sığmayan dosyanın nedeni de aynı kuralı izler.
  await picker(page).setInputFiles([
    { name: "bozuk-2.jpg", mimeType: "image/jpeg", buffer: Buffer.from("x") },
  ]);
  await expect(tiles(page).filter({ hasText: "bozuk-2.jpg" })).toContainText(
    "Fotoğraf açılamadı",
  );
  await page.getByRole("button", { name: "1. fotoğrafı sil" }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Fotoğrafı sil" })
    .click();
  await count(page, 4);
  await picker(page).setInputFiles([
    { ...small, name: "sigan.jpg" },
    { ...small, name: "sigmayan.jpg" },
  ]);
  const alert = page.locator("main [role=alert]");
  await expect(alert).toContainText("sigmayan.jpg: En fazla 6 fotoğraf");
  await expect(alert).toContainText("Yüklenemeyen dosya da yer kaplıyor.");
});

test("klavyeyle yeniden denenince ve yükleme bitince focus kaybolmaz", async ({
  page,
  account,
}) => {
  await openDraft(page, account);
  const title = page.getByRole("heading", { name: /^Fotoğrafların/ });
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  let requests = 0;
  await page.route(IMAGES_API, async (route) => {
    if (++requests === 1) return route.abort("connectionreset");
    await held;
    await route.continue();
  });
  await picker(page).setInputFiles(await photo("bir.jpg", 300, 200));
  await page.getByRole("button", { name: "Tekrar dene" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Tekrar dene" })).toHaveCount(
    0,
  );
  await expect(title).toBeFocused();

  // Yükleme sürerken odaktaki düğme, dosya gidince kapanır ve sonra kaybolur.
  release();
  await count(page, 1);
  await expect(title).toBeFocused();
});

test("yükleme sürerken odaktaki düğme kaybolunca focus başlığa geçer", async ({
  page,
  account,
}) => {
  await openDraft(page, account);
  // Küçültme bekletilir: düğme odaktayken yükleme kendiliğinden ilerler.
  await page.evaluate(() => {
    const real = window.createImageBitmap.bind(window);
    window.createImageBitmap = (async (source: ImageBitmapSource) => {
      await new Promise((resolve) =>
        window.addEventListener("devam", resolve, { once: true }),
      );
      return real(source);
    }) as typeof window.createImageBitmap;
  });
  await picker(page).setInputFiles(await photo("bir.jpg", 300, 200));
  const cancel = page.getByRole("button", { name: "İptal et" });
  await cancel.focus();
  await expect(cancel).toBeFocused();
  await page.evaluate(() => window.dispatchEvent(new Event("devam")));
  await count(page, 1);
  await expect(
    page.getByRole("heading", { name: "Fotoğrafların (1/6)" }),
  ).toBeFocused();
});

test("silmeden sonra eklenen fotoğraf focus'u çalmaz", async ({
  page,
  account,
}) => {
  await openDraft(page, account);
  await picker(page).setInputFiles(await photo("bir.jpg", 300, 200));
  await count(page, 1);
  await page.getByRole("button", { name: "1. fotoğrafı sil" }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Fotoğrafı sil" })
    .click();
  await count(page, 0);
  await picker(page).focus();
  await picker(page).setInputFiles(await photo("iki.jpg", 300, 200));
  await count(page, 1);
  await expect(picker(page)).toBeFocused();
});

test("son boş yer dolunca kapanan seçicideki focus başlığa geçer", async ({
  page,
  account,
}) => {
  await openDraft(page, account);
  const small = await photo("a.jpg", 300, 200);
  await picker(page).focus();
  await picker(page).setInputFiles(
    Array.from({ length: 6 }, (_, index) => ({
      ...small,
      name: `foto-${index + 1}.jpg`,
    })),
  );
  await count(page, 6);
  await expect(
    page.getByRole("heading", { name: "Fotoğrafların (6/6)" }),
  ).toBeFocused();
});

test("başkasının taslağı 404 verir, oturumsuz istek reddedilir (T-01)", async ({
  page,
  account,
}) => {
  const victim = await createAccount();
  const victimDraft = await createDraft(victim);
  await openDraft(page, account);
  const response = await page.goto(`/analizler/${victimDraft}`);
  expect(response?.status()).toBe(404);

  const url = `/api/analyses/${victimDraft}/images`;
  const { buffer: data } = await photo("a.jpg", 100, 100);
  const headers = { "content-type": "image/jpeg" };
  expect((await page.request.post(url, { data, headers })).status()).toBe(404);
  await page.context().clearCookies();
  expect((await page.request.post(url, { data, headers })).status()).toBe(401);
  expect(
    (await page.request.delete(`${url}/${crypto.randomUUID()}`)).status(),
  ).toBe(401);
  expect(await readImages(victimDraft)).toEqual([]);
  await deleteAccount(victim);
});

test("oturum bittiyse dosyanın yanında yazar", async ({ page, account }) => {
  await openDraft(page, account);
  await page.context().clearCookies();
  await picker(page).setInputFiles(await photo("a.jpg", 300, 200));
  await expect(tiles(page)).toContainText("Oturumun kapandı");
});

test("fotoğraf sürüklenip bırakılır; klavyeyle seçici açılır", async ({
  page,
  account,
}) => {
  // Dinleme baştan açılır; tuşa basarken açılırsa yük altında olay kaçabilir.
  const choosers: boolean[] = [];
  page.on("filechooser", (chooser) => choosers.push(chooser.isMultiple()));
  await openDraft(page, account);
  const { buffer } = await photo("birakilan.jpg", 300, 200);
  const transfer = await page.evaluateHandle((base64) => {
    const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
    const data = new DataTransfer();
    data.items.add(new File([bytes], "birakilan.jpg", { type: "image/jpeg" }));
    return data;
  }, buffer.toString("base64"));
  // Sayfanın JavaScript'i hazır değilken bırakılan dosya işlenmez; o zaman yinelenir.
  await expect(async () => {
    await page
      .locator("label:has(input[type=file])")
      .dispatchEvent("drop", { dataTransfer: transfer });
    await expect(tiles(page)).not.toHaveCount(0, { timeout: 1000 });
  }).toPass();
  await count(page, 1);

  await picker(page).focus();
  await expect(picker(page)).toBeFocused();
  await page.keyboard.press("Enter");
  await expect.poll(() => choosers).toEqual([true]);
});

test("sayfa hazır olmadan seçilen fotoğraf kaybolmaz", async ({
  page,
  account,
}) => {
  await openDraft(page, account);
  // Yavaş ağ: sayfa görünür ama JavaScript henüz inmemiştir.
  let release = () => {};
  const ready = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/_next/static/**/*.js*", async (route) => {
    await ready;
    await route.continue();
  });
  await page.reload({ waitUntil: "commit" });
  await picker(page).setInputFiles(await photo("erken.jpg", 300, 200));
  release();
  await count(page, 1);
});
