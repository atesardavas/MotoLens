import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";

import { createClient } from "@supabase/supabase-js";
import { inject } from "vitest";

import { createAdminClient } from "@/lib/server/supabase-admin";
import type { Database } from "@/lib/supabase/database.types";

process.env.SUPABASE_URL = inject("supabaseUrl");
process.env.SUPABASE_PUBLISHABLE_KEY = inject("publishableKey");
process.env.SUPABASE_SECRET_KEY = inject("secretKey");

export const BUCKET = "analysis-images";
export const admin = createAdminClient();

/** Uygulamayı atlayan biri: elinde yalnızca publishable anahtar var. */
export function createPublicClient() {
  return createClient<Database>(
    inject("supabaseUrl"),
    inject("publishableKey"),
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}

export async function createTestUser() {
  const email = `test-${randomUUID()}@example.com`;
  const password = randomUUID();
  const created = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (created.error) throw created.error;
  const client = createPublicClient();
  const signedIn = await client.auth.signInWithPassword({ email, password });
  if (signedIn.error) throw signedIn.error;
  return { id: created.data.user.id, email, password, client };
}

export type TestUser = Awaited<ReturnType<typeof createTestUser>>;

export const motorcycle = {
  vehicle_type: "motorcycle",
  make: "Test Marka",
  model: "T1",
  model_year: 2020,
} as const;

export async function addMotorcycle(user: TestUser) {
  const { data } = await user.client
    .from("motorcycles")
    .insert(motorcycle)
    .select("id, owner_id")
    .single()
    .throwOnError();
  return data;
}

/** Motosiklet verilmezse yenisi eklenir: bir motosikletin tek taslağı olabilir (K-27). */
export async function addAnalysis(user: TestUser, motorcycleId?: string) {
  motorcycleId ??= (await addMotorcycle(user)).id;
  const { data } = await admin
    .from("analyses")
    .insert({ owner_id: user.id, motorcycle_id: motorcycleId })
    .select("id, updated_at")
    .single()
    .throwOnError();
  return data;
}

export function imageRow(ownerId: string, analysisId: string, sortOrder = 0) {
  const folder = `${ownerId}/${analysisId}`;
  return {
    owner_id: ownerId,
    analysis_id: analysisId,
    storage_path: `${folder}/${randomUUID()}.webp`,
    preview_path: `${folder}/${randomUUID()}.webp`,
    mime_type: "image/webp",
    size_bytes: 1000,
    sort_order: sortOrder,
  };
}

/** Yalnızca yerel veritabanında, yönetici olarak SQL çalıştırır. */
export function runSql(statement: string): string {
  return execFileSync(
    "npx",
    ["supabase", "db", "query", "--output-format", "json", statement],
    { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
  );
}

type Rows = Record<string, unknown>[];

/** Satır döndüren tek bir SQL sorgusu */
export function sql(query: string): Rows {
  // CLI, bir AI aracı içinden çalışınca satırları { rows } içine koyar;
  // terminalde ve CI'da doğrudan dizi yazar.
  const output = JSON.parse(runSql(query)) as Rows | { rows: Rows };
  return Array.isArray(output) ? output : output.rows;
}

/** Kullanıcının Storage'daki bütün dosyaları; kaydı olmayanlar dahil. */
export const storedFiles = (userId: string) =>
  sql(
    `select name from storage.objects where bucket_id = '${BUCKET}' and name like '${userId}/%'`,
  ).map(({ name }) => String(name));

/** Test kullanıcısını dosyalarıyla birlikte siler. */
export async function removeTestUser(user: TestUser) {
  const files = storedFiles(user.id);
  if (files.length > 0) await admin.storage.from(BUCKET).remove(files);
  await admin.auth.admin.deleteUser(user.id);
}

export const sampleReport = {
  motorcycle_visible: true,
  summary: "Sağ grenajda çizik olabilir.",
  overall_risk: "medium",
  evidence_quality: "limited",
  findings: [],
  not_assessable: [],
  buyer_checklist: ["Bir ustaya göster."],
};

/** Kaydı AI çağırmadan tamamlar. */
export async function completeAnalysis(id: string, result: object = {}) {
  await admin
    .from("analyses")
    .update({
      status: "completed",
      completed_at: new Date().toISOString(),
      result: { ...sampleReport, ...result },
    })
    .eq("id", id)
    .throwOnError();
}
