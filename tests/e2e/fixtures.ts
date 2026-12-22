import { randomInt, randomUUID } from "node:crypto";

import { createClient } from "@supabase/supabase-js";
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
