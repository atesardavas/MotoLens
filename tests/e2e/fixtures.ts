import { randomInt, randomUUID } from "node:crypto";

import { createClient } from "@supabase/supabase-js";
import sharp from "sharp";
import {
  expect,
  test as base,
  type BrowserContext,
  type Page,
} from "@playwright/test";

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Eksik: ${name}`);
  return value;
}

/** Yerel Supabase yöneticisi: test kullanıcısı açar ve siler. */
export const admin = createClient(
  requiredEnv("SUPABASE_URL"),
  requiredEnv("SUPABASE_SECRET_KEY"),
  { auth: { persistSession: false, autoRefreshToken: false } },
);

export type Account = { id: string; email: string; password: string };

export const uniqueEmail = () => `e2e-${randomUUID()}@example.com`;

export async function createAccount(): Promise<Account> {
  const account = { email: uniqueEmail(), password: `Sifre-${randomUUID()}` };
  const { data, error } = await admin.auth.admin.createUser({
    ...account,
    email_confirm: true,
  });
  if (error) throw error;
  return { ...account, id: data.user.id };
}

/** Storage'da kullanıcının fotoğraf klasörleri; dosyası kalmayan klasör görünmez. */
export async function listFolders({ id }: Account): Promise<string[]> {
  const { data, error } = await admin.storage.from("analysis-images").list(id);
  if (error) throw error;
  return data.map(({ name }) => name);
}

/** Hesabı siler. Fotoğraf dosyaları kayıtlarla birlikte silinmez; önce onlar gider. */
export async function deleteAccount({ id }: Account) {
  const bucket = admin.storage.from("analysis-images");
  const { data: analyses } = await admin
    .from("analyses")
    .select("id")
    .eq("owner_id", id);
  for (const analysis of analyses ?? []) {
    const folder = `${id}/${analysis.id}`;
    const { data: files } = await bucket.list(folder);
    if (files?.length) {
      await bucket.remove(files.map(({ name }) => `${folder}/${name}`));
    }
  }
  await admin.auth.admin.deleteUser(id);
}

export const sampleMotorcycle = {
  vehicle_type: "motorcycle",
  make: "Örnek Marka",
  model: "N250",
  model_year: 2019,
  mileage_km: 24500,
  asking_price: 185000,
};

/** Kaydı kullanıcının kendi oturumuyla ekler; yönetici bu tabloya yazamaz. */
export async function addMotorcycles(
  { email, password }: Account,
  rows: Record<string, unknown>[] = [sampleMotorcycle],
): Promise<string[]> {
  const client = createClient(
    requiredEnv("SUPABASE_URL"),
    requiredEnv("SUPABASE_PUBLISHABLE_KEY"),
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  const { error } = await client.auth.signInWithPassword({ email, password });
  if (error) throw error;
  const ids: string[] = [];
  // Tek tek: liste sırası eklenme zamanına bağlıdır.
  for (const row of rows) {
    const { data } = await client
      .from("motorcycles")
      .insert(row)
      .select("id")
      .single()
      .throwOnError();
    ids.push(data.id);
  }
  return ids;
}

/** Kayıtlı rapor (snake_case); AI çağrılmadan rapor ekranını denemek için */
export const sampleReport = {
  motorcycle_visible: true,
  summary:
    "Sağ grenajda çizik olabilecek bir iz ve zincirde pas rengi görülüyor. Fotoğraflar mekanik durumu değerlendirmek için yeterli değil.",
  overall_risk: "medium",
  evidence_quality: "limited",
  findings: [
    {
      category: "visible_damage",
      title: "Olası çizik",
      location: "Sağ yan grenaj",
      description:
        "Bu bölümde yüzey boyunca uzanan bir iz var. Çizik mi, ışık yansıması mı olduğu kesin değil.",
      severity: "low",
      confidence: "medium",
      photo_index: 0,
      recommended_check:
        "Parçaya gün ışığında yakından bak; boya ve plastik bütünlüğünü kontrol ettir.",
    },
    {
      category: "corrosion",
      title: "Pas rengi ve kuruluk",
      location: "Zincir ve arka dişli",
      description:
        "Zincir baklalarında turuncuya dönen bir renk seçiliyor. Yağlama yapılmamış olabilir.",
      severity: "medium",
      confidence: "high",
      photo_index: 1,
      recommended_check:
        "Zincir gerginliğini ve dişli uçlarının aşınmasını ustaya ölçtür.",
    },
  ],
  not_assessable: [
    "Motorun iç mekanik durumu",
    "Fren ve ABS performansı",
    "Elektronik sistemler",
    "Şasi doğruluğu",
    "Kilometre bilgisinin gerçekliği",
    "Sol taraf ve arka lastik",
  ],
  buyer_checklist: [
    "Bağımsız bir motosiklet ustasına fiziksel kontrol yaptır.",
    "Şasi ve motor numarasını ruhsatla karşılaştır.",
    "Motoru soğukken çalıştırıp sesini ve dumanını kontrol ettir.",
  ],
};

export const FULL_WIDTH = 1200;
const photoColors = ["#5b7f8a", "#a9743f", "#6f8f62", "#77698f"];

/**
 * Tamamlanmış analiz. 6'dan az fotoğrafta sıra değerleri 0'dan başlamaz: aradan
 * fotoğraf silinmiş gibi. Veritabanı yalnızca 0–5 kabul eder.
 * Fotoğraflar uydurma renkli görsellerdir.
 */
export async function addReport(
  account: Account,
  result: Record<string, unknown> = sampleReport,
  photoCount = 3,
  motorcycle: Record<string, unknown> = sampleMotorcycle,
) {
  const [motorcycleId] = await addMotorcycles(account, [motorcycle]);
  const { data } = await admin
    .from("analyses")
    .insert({ owner_id: account.id, motorcycle_id: motorcycleId })
    .select("id")
    .single()
    .throwOnError();
  const id = data.id as string;
  const firstOrder = photoCount < 6 ? 1 : 0;
  const photos: { id: string; previewPath: string }[] = [];
  for (let index = 0; index < photoCount; index++) {
    const folder = `${account.id}/${id}`;
    const full = `${folder}/${randomUUID()}.webp`;
    const preview = `${folder}/${randomUUID()}.webp`;
    for (const [path, width] of [
      [full, FULL_WIDTH],
      [preview, 640],
    ] as const) {
      const file = await sharp({
        create: {
          width,
          height: width * 0.75,
          channels: 3,
          background: photoColors[index % photoColors.length],
        },
      })
        .webp()
        .toBuffer();
      const { error } = await admin.storage
        .from("analysis-images")
        .upload(path, file, { contentType: "image/webp" });
      if (error) throw error;
    }
    const saved = await admin
      .from("analysis_images")
      .insert({
        owner_id: account.id,
        analysis_id: id,
        storage_path: full,
        preview_path: preview,
        mime_type: "image/webp",
        size_bytes: 1000,
        sort_order: firstOrder + index,
      })
      .select("id")
      .single()
      .throwOnError();
    photos.push({ id: saved.data.id as string, previewPath: preview });
  }
  await admin
    .from("analyses")
    .update({
      status: "completed",
      completed_at: "2026-12-27T10:00:00Z",
      result,
    })
    .eq("id", id)
    .throwOnError();
  return { id, path: `/analizler/${id}`, photos, motorcycleId };
}

/** Her test ayrı bir ağdan geliyormuş gibi davranır; istek sınırları karışmaz. */
const randomIp = () =>
  `10.${randomInt(256)}.${randomInt(256)}.${randomInt(256)}`;

export async function signIn(page: Page, account: Account, path = "/giris") {
  await page.goto(path);
  await page.getByLabel("E-posta").fill(account.email);
  await page.getByLabel("Şifre", { exact: true }).fill(account.password);
  await page.getByRole("button", { name: "Giriş yap" }).click();
}

type StorageState = Awaited<ReturnType<BrowserContext["storageState"]>>;

/** Oturumsuz ziyaretçi */
export const test = base.extend<{ account: Account }>({
  // Playwright ilk parametrenin { } biçiminde yazılmasını ister.
  extraHTTPHeaders: async ({}, provide) => {
    await provide({ "x-forwarded-for": randomIp() });
  },
  account: async ({}, provide) => {
    const account = await createAccount();
    await provide(account);
    await deleteAccount(account);
  },
});

/** Oturumu açık ve bir motosikleti olan kullanıcı; giriş her test işçisinde bir kez yapılır. */
export const signedInTest = test.extend<
  object,
  {
    session: { account: Account; state: StorageState; motorcycleId: string };
  }
>({
  session: [
    async ({ browser }, provide, { project }) => {
      const account = await createAccount();
      const [motorcycleId] = await addMotorcycles(account);
      const context = await browser.newContext({
        baseURL: project.use.baseURL,
        extraHTTPHeaders: { "x-forwarded-for": randomIp() },
      });
      const page = await context.newPage();
      await signIn(page, account);
      await expect(page).toHaveURL("/panel");
      const state = await context.storageState();
      await context.close();
      await provide({ account, state, motorcycleId });
      await deleteAccount(account);
    },
    { scope: "worker" },
  ],
  storageState: async ({ session }, provide) => {
    await provide(session.state);
  },
});

/** Yerel posta kutusundaki son e-postanın bağlantısı (yalnızca yol; adres testte farklı) */
export async function readEmailLink(email: string, count = 1) {
  const mailUrl = requiredEnv("E2E_MAIL_URL");
  const search = async (): Promise<{ ID: string }[]> => {
    const query = encodeURIComponent(`to:"${email}"`);
    const response = await fetch(`${mailUrl}/api/v1/search?query=${query}`);
    return ((await response.json()) as { messages: { ID: string }[] }).messages;
  };
  await expect.poll(async () => (await search()).length).toBe(count);
  const [{ ID }] = await search();
  const message = (await (
    await fetch(`${mailUrl}/api/v1/message/${ID}`)
  ).json()) as { HTML: string; Subject: string };
  const href = /href="([^"]+)"/.exec(message.HTML)?.[1].replace(/&amp;/g, "&");
  if (!href) throw new Error("E-postada bağlantı yok");
  const url = new URL(href);
  return { path: `${url.pathname}${url.search}`, subject: message.Subject };
}

export async function countEmails(email: string): Promise<number> {
  const query = encodeURIComponent(`to:"${email}"`);
  const response = await fetch(
    `${requiredEnv("E2E_MAIL_URL")}/api/v1/search?query=${query}`,
  );
  return ((await response.json()) as { messages: unknown[] }).messages.length;
}

export { expect };
