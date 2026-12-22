import type { Page } from "@playwright/test";

import {
  addMotorcycles,
  expect,
  signedInTest,
  signIn,
  test as anonymousTest,
} from "./fixtures";

const publicScreens = [
  "/",
  "/giris",
  "/giris?durum=oturum-bitti",
  "/giris?durum=cikis",
  "/giris?durum=ulasilamadi",
  "/kayit",
  "/kayit?durum=gonderildi",
  "/sifremi-unuttum",
  "/sifremi-unuttum?durum=gecersiz",
  "/sifremi-unuttum?durum=ulasilamadi",
  "/sifremi-unuttum?durum=gonderildi",
  "/dogrulama-gonder",
  "/dogrulama-gonder?durum=gecersiz",
  "/dogrulama-gonder?durum=gonderildi",
];

/** Verisi hâlâ örnek (mock) olan kişisel ekranlar ve durumları */
const mockScreens: Record<string, string[]> = {
  "/panel": ["bos", "yukleniyor", "hata", "devre-disi"],
  "/analizler": ["bos", "yukleniyor", "hata", "devre-disi"],
  "/analizler/yeni": ["basarili", "devre-disi"],
  "/analizler/ornek-bekleyen": ["hata", "basarili", "devre-disi"],
  "/analizler/ornek-hatali": ["yukleniyor", "basarili", "devre-disi"],
  "/analizler/ornek-rapor": [
    "bos",
    "yetersiz",
    "yukleniyor",
    "hata",
    "devre-disi",
  ],
};

/** Yatay taşma, tek h1, dokunma hedefi ve birincil eylem sayısı */
async function expectSoundLayout(page: Page) {
  const report = await page.evaluate(() => {
    const isVisible = (element: Element) =>
      element.checkVisibility() && element.getBoundingClientRect().width > 1;
    const targets = Array.from(
      document.querySelectorAll("a, button, summary, input:not([type=radio])"),
    ).filter(isVisible);
    return {
      overflow:
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
      headings: document.querySelectorAll("h1").length,
      smallTargets: targets
        .filter((element) => element.getBoundingClientRect().height < 44)
        .map((element) => element.textContent),
      primaryActions: Array.from(
        document.querySelectorAll("main .bg-primary"),
      ).filter((element) => element.matches("a, button") && isVisible(element))
        .length,
    };
  });
  expect(report.overflow).toBeLessThanOrEqual(0);
  expect(report.headings).toBe(1);
  expect(report.smallTargets).toEqual([]);
  expect(report.primaryActions).toBeLessThanOrEqual(1);
}

function collectProblems(page: Page): string[] {
  const problems: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") problems.push(message.text());
  });
  page.on("pageerror", (error) => problems.push(error.message));
  return problems;
}

anonymousTest("herkese açık ekranlar düzgün açılır", async ({ page }) => {
  const problems = collectProblems(page);
  for (const path of publicScreens) {
    await anonymousTest.step(path, async () => {
      await page.goto(path);
      await expectSoundLayout(page);
    });
  }
  expect(problems).toEqual([]);
});

signedInTest(
  "gerçek verili ekranlar düzgün açılır",
  async ({ page, session }) => {
    const problems = collectProblems(page);
    const detail = `/motosikletler/${session.motorcycleId}`;
    for (const path of [
      "/profil",
      "/panel?bildirim=sifre-yenilendi",
      "/motosikletler",
      "/motosikletler?bildirim=silindi",
      "/motosikletler/yeni",
      detail,
      `${detail}?bildirim=eklendi`,
      `${detail}/duzenle`,
      `/analizler/yeni?motosiklet=${session.motorcycleId}`,
    ]) {
      await page.goto(path);
      await expectSoundLayout(page);
    }
    expect(problems).toEqual([]);
  },
);

for (const [path, states] of Object.entries(mockScreens)) {
  signedInTest(`${path}: bütün durumlar düzgün açılır`, async ({ page }) => {
    const problems = collectProblems(page);
    for (const state of [null, ...states]) {
      await signedInTest.step(state ?? "varsayılan", async () => {
        await page.goto(state ? `${path}?durum=${state}` : path);
        // Örnek veri taşıyan her ekran bunu söyler.
        await expect(page.locator("[data-mock]").first()).toBeVisible();
        await expectSoundLayout(page);
      });
    }
    expect(problems).toEqual([]);
  });
}

signedInTest(
  "menü ve form klavyeyle kullanılır, focus yeni başlığa taşınır",
  async ({ page }) => {
    await page.goto("/panel");
    await page.keyboard.press("Tab");
    const skipLink = page.getByRole("link", { name: "İçeriğe geç" });
    await expect(skipLink).toBeFocused();
    expect((await skipLink.boundingBox())?.height).toBeGreaterThanOrEqual(44);

    const profile = page
      .getByRole("navigation", { name: "Ana menü" })
      .getByRole("link", { name: "Profil" });
    // Logo, Panel, Motosikletler, Analizler, Profil
    for (let i = 0; i < 5; i++) await page.keyboard.press("Tab");
    await expect(profile).toBeFocused();
    await expect(profile).toHaveCSS("outline-style", "solid");
    await page.keyboard.press("Enter");

    await expect(
      page.getByRole("heading", { level: 1, name: "Profil" }),
    ).toBeFocused();
    await expect(profile).toHaveAttribute("aria-current", "page");
  },
);

signedInTest(
  "sayfa tam yüklenmeden menüye basılınca focus yeni başlığa taşınır",
  async ({ page }) => {
    // Menü çalışır hale gelir gelmez, başlık henüz hazır değilken bağlantıya basar.
    // React bir öğeyi bağlayınca üstüne "__reactProps…" alanı ekler; bu alan
    // değişirse aşağıdaki ilk kontrol testi durdurur.
    await page.addInitScript(() => {
      const isReady = (element: Element | null) =>
        element !== null &&
        Object.keys(element).some((key) => key.startsWith("__reactProps"));
      const channel = new MessageChannel();
      channel.port1.onmessage = () => {
        const link = Array.from(
          document.querySelectorAll<HTMLAnchorElement>('nav a[href="/profil"]'),
        ).find((element) => element.checkVisibility());
        if (link && isReady(link)) {
          const isTitleReady = isReady(document.querySelector("h1"));
          document.documentElement.dataset.titleAtClick = isTitleReady
            ? "hazir"
            : "bekliyor";
          link.click();
          return;
        }
        channel.port2.postMessage(null);
      };
      channel.port2.postMessage(null);
    });
    await page.goto("/panel");

    await expect(page).toHaveURL("/profil");
    await expect(page.locator("html")).toHaveAttribute(
      "data-title-at-click",
      "bekliyor",
    );
    await expect(
      page.getByRole("heading", { level: 1, name: "Profil" }),
    ).toBeFocused();
  },
);

anonymousTest(
  "boş ve hatalı giriş formu Türkçe açıklama verir, ilk alana gider",
  async ({ page }) => {
    await page.goto("/giris");
    const email = page.getByLabel("E-posta");
    const submit = page.getByRole("button", { name: "Giriş yap" });

    await submit.click();
    await expect(email).toBeFocused();
    await expect(email).toHaveAccessibleDescription("E-posta adresini yaz.");
    await expect(
      page.getByText("Gönderilemedi: 2 alanda düzeltme gerekiyor."),
    ).toBeVisible();

    await email.fill("yanlis");
    await page.getByLabel("Şifre", { exact: true }).fill("ornek-sifre");
    await submit.click();
    await expect(email).toHaveAccessibleDescription(
      "Adres eksik. Örnek: ad@ornek.com",
    );
    await expect(page.getByLabel("Şifre", { exact: true })).toHaveValue(
      "ornek-sifre",
    );
    await expect(page).toHaveURL("/giris");
  },
);

anonymousTest(
  "temel akış: giriş, panel, motosiklet seçimi, durum, geçmiş, rapor",
  async ({ page, account }) => {
    await addMotorcycles(account);
    await signIn(page, account);
    await expect(page).toHaveURL("/panel");

    await page.getByRole("link", { name: "Yeni analiz başlat" }).click();
    await page.getByRole("button", { name: "Devam et" }).click();
    await expect(
      page.getByText("Devam etmek için bir motosiklet seç."),
    ).toBeVisible();
    await page.getByLabel("Örnek Marka N250").check();
    await page.getByRole("button", { name: "Devam et" }).click();

    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Fotoğrafların inceleniyor",
      }),
    ).toBeVisible();
    await page.getByRole("link", { name: "Geçmişe git" }).click();
    await page.getByRole("link", { name: /^Raporu aç/ }).click();
    await expect(page.getByText("Bu rapor ekspertiz değildir")).toBeVisible();
    await page.getByRole("link", { name: "Kontrol listesine git" }).click();
    await expect(
      page.getByRole("heading", { name: "Almadan önce kontrol ettir" }),
    ).toBeInViewport();
  },
);

signedInTest(
  "silme onayı Vazgeç ile açılır, Esc ile kapanır, focus geri döner",
  async ({ page }) => {
    await page.goto("/profil");
    const trigger = page.getByRole("button", { name: "Hesabı sil" });
    await trigger.click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toHaveAccessibleName("Hesabını silmek istiyor musun?");
    await expect(dialog.getByRole("button", { name: "Vazgeç" })).toBeFocused();
    await expect(
      dialog.getByRole("button", { name: "Hesabımı kalıcı olarak sil" }),
    ).toBeDisabled();

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  },
);

signedInTest("bilinmeyen analiz 404 döner", async ({ page }) => {
  const response = await page.goto("/analizler/baska-kullanicinin-kaydi");
  expect(response?.status()).toBe(404);
  await expect(
    page.getByRole("heading", { level: 1, name: "Sayfa bulunamadı" }),
  ).toBeVisible();
});

signedInTest(
  "geçersiz durum değeri sayfaya yazılmaz, varsayılan ekran açılır",
  async ({ page }) => {
    await page.goto("/panel?durum=%3Cscript%3Ealert(1)%3C/script%3E");
    await expect(page.getByRole("list").getByText("Rapor hazır")).toBeVisible();
    await expect(page.getByText("alert(1)")).toHaveCount(0);
  },
);

signedInTest.describe("karanlık tema", () => {
  signedInTest.use({ colorScheme: "dark" });

  signedInTest("cihaz ayarını izler", async ({ page }) => {
    const pageBrightness = () =>
      page.evaluate(() => {
        const canvas = document.createElement("canvas").getContext("2d");
        if (!canvas) throw new Error("canvas yok");
        canvas.fillStyle = getComputedStyle(document.body).backgroundColor;
        canvas.fillRect(0, 0, 1, 1);
        return canvas.getImageData(0, 0, 1, 1).data[0];
      });

    await page.goto("/panel");
    expect(await pageBrightness()).toBeLessThan(60);
    await page.emulateMedia({ colorScheme: "light" });
    expect(await pageBrightness()).toBeGreaterThan(220);
  });
});
