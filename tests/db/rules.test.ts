import { randomUUID } from "node:crypto";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { getDbErrorKind } from "@/lib/db-errors";
import type { Database } from "@/lib/supabase/database.types";

import { waitForFreshWindow } from "../rate-limit-window";

import {
  addAnalysis,
  addMotorcycle,
  admin,
  createPublicClient,
  createTestUser,
  imageRow,
  motorcycle,
  runSql,
  sql,
  type TestUser,
} from "./helpers";

const CHECK = "23514";

let userA: TestUser;
let userB: TestUser;
let motorcycleId: string;

beforeAll(async () => {
  [userA, userB] = await Promise.all([createTestUser(), createTestUser()]);
  motorcycleId = (await addMotorcycle(userA)).id;
});

afterAll(async () => {
  for (const user of [userA, userB]) {
    if (user) await admin.auth.admin.deleteUser(user.id);
  }
});

describe("sahiplik bağı (bileşik foreign key, K-06)", () => {
  it("sunucu bile başkasının motosikletine analiz bağlayamaz", async () => {
    const { error } = await admin
      .from("analyses")
      .insert({ owner_id: userB.id, motorcycle_id: motorcycleId });
    expect(error?.code).toBe("23503");
  });

  it("sunucu bile başkasının analizine fotoğraf bağlayamaz", async () => {
    const analysis = await addAnalysis(userA);
    const { error } = await admin
      .from("analysis_images")
      .insert(imageRow(userB.id, analysis.id));
    expect(error?.code).toBe("23503");
  });
});

describe("değer sınırları", () => {
  it.each([
    ["eksi kilometre", { mileage_km: -1 }],
    ["eksi fiyat", { asking_price: -1 }],
    ["1900 öncesi yıl", { model_year: 1899 }],
    ["boş marka", { make: "   " }],
    ["uzun not", { notes: "a".repeat(2001) }],
    ["javascript: bağlantısı", { listing_url: "javascript:alert(1)" }],
    ["geçersiz para birimi", { currency: "tl" }],
  ])("%s reddedilir", async (_name, change) => {
    const { error } = await userA.client
      .from("motorcycles")
      .insert({ ...motorcycle, ...change });
    expect(error?.code).toBe(CHECK);
    expect(getDbErrorKind(error?.code)).toBe("invalid_value");
  });

  it("rapor yalnızca completed, hata kodu yalnızca failed kaydında olur", async () => {
    const { id } = await addAnalysis(userA);
    const update = (
      values: Database["public"]["Tables"]["analyses"]["Update"],
    ) => admin.from("analyses").update(values).eq("id", id).select("status");
    const now = new Date().toISOString();

    expect((await update({ status: "completed" })).error?.code).toBe(CHECK);
    expect((await update({ result: { a: 1 } })).error?.code).toBe(CHECK);
    expect((await update({ status: "failed" })).error?.code).toBe(CHECK);
    expect(
      (await update({ status: "failed", error_code: "Hata: ad@ornek.com" }))
        .error?.code,
    ).toBe(CHECK);
    expect((await update({ input_tokens: -1 })).error?.code).toBe(CHECK);

    const done = await update({
      status: "completed",
      result: { summary: "test" },
      completed_at: now,
      input_tokens: 1200,
      output_tokens: 300,
      cost_usd: 0.0123,
    });
    expect(done.data).toEqual([{ status: "completed" }]);
  });

  it("aynı anda gelen 8 fotoğraftan en çok 6'sı kaydedilir", async () => {
    const { id } = await addAnalysis(userA);
    const results = await Promise.all(
      [0, 1, 2, 3, 4, 5, 5, 6].map((order) =>
        admin.from("analysis_images").insert(imageRow(userA.id, id, order)),
      ),
    );
    const codes = results.map((r) => r.error?.code).filter(Boolean);
    expect(codes.sort()).toEqual(["23505", CHECK]);
  });

  it("başka klasörü gösteren dosya yolu reddedilir", async () => {
    const { id } = await addAnalysis(userA);
    const { error } = await admin.from("analysis_images").insert({
      ...imageRow(userA.id, id),
      preview_path: `${userB.id}/${id}/${randomUUID()}.webp`,
    });
    expect(error?.code).toBe(CHECK);
  });
});

describe("tek taslak (K-27)", () => {
  it("motosikletin ikinci taslağı reddedilir; başlatılmış analiz engel olmaz", async () => {
    const { id } = await addMotorcycle(userA);
    const analysis = await addAnalysis(userA, id);
    const addDraft = () =>
      admin.from("analyses").insert({ owner_id: userA.id, motorcycle_id: id });
    expect((await addDraft()).error?.code).toBe("23505");

    await admin
      .from("analyses")
      .update({ status: "pending" })
      .eq("id", analysis.id)
      .throwOnError();
    expect((await addDraft()).error).toBeNull();
  });
});

describe("silme (A-12, K-04)", () => {
  it("analizi olan motosiklet silinemez, analiz silinince silinir", async () => {
    const { id } = await addMotorcycle(userA);
    const analysis = await addAnalysis(userA, id);
    const remove = () =>
      userA.client.from("motorcycles").delete().eq("id", id).select("id");

    const blocked = await remove();
    expect(getDbErrorKind(blocked.error?.code)).toBe("in_use");

    await admin.from("analyses").delete().eq("id", analysis.id).throwOnError();
    expect((await remove()).data).toEqual([{ id }]);
  });

  it("hesap silinince bütün kayıtları silinir", async () => {
    const user = await createTestUser();
    const { id } = await addMotorcycle(user);
    const analysis = await addAnalysis(user, id);
    await admin
      .from("analysis_images")
      .insert(imageRow(user.id, analysis.id))
      .throwOnError();

    const { error } = await admin.auth.admin.deleteUser(user.id);
    expect(error).toBeNull();
    const rows = await Promise.all([
      admin.from("profiles").select("id").eq("id", user.id),
      admin.from("motorcycles").select("id").eq("owner_id", user.id),
      admin.from("analyses").select("id").eq("owner_id", user.id),
      admin.from("analysis_images").select("id").eq("owner_id", user.id),
    ]);
    expect(rows.map((r) => r.data)).toEqual([[], [], [], []]);
  });
});

describe("atomik durum geçişi (A-09)", () => {
  const start = (id: string) =>
    admin
      .from("analyses")
      .update({ status: "pending", error_code: null })
      .eq("id", id)
      .eq("owner_id", userA.id)
      .in("status", ["draft", "failed"])
      .select("id");

  it("aynı anda gelen 10 başlatma isteğinden yalnızca biri başarılı olur", async () => {
    const { id } = await addAnalysis(userA);
    const results = await Promise.all(
      Array.from({ length: 10 }, () => start(id)),
    );
    expect(results.every((r) => r.error === null)).toBe(true);
    expect(results.filter((r) => r.data?.length === 1)).toHaveLength(1);
  });

  it("eski denemenin geç gelen sonucu yeni denemeyi değiştirmez", async () => {
    const { id } = await addAnalysis(userA);
    const begin = async () => {
      await start(id).throwOnError();
      const { data } = await admin
        .from("analyses")
        .update({ status: "processing" })
        .eq("id", id)
        .select("updated_at")
        .single()
        .throwOnError();
      return data.updated_at;
    };
    const finish = (startedAt: string) =>
      admin
        .from("analyses")
        .update({
          status: "completed",
          result: { startedAt },
          completed_at: new Date().toISOString(),
        })
        .eq("id", id)
        .eq("status", "processing")
        .eq("updated_at", startedAt)
        .select("id");

    const first = await begin();
    await admin
      .from("analyses")
      .update({ status: "failed", error_code: "timeout" })
      .eq("id", id)
      .throwOnError();
    const second = await begin();

    expect((await finish(first)).data).toEqual([]);
    expect((await finish(second)).data).toEqual([{ id }]);
  });
});

describe("istek sınırı sayacı (A-08)", () => {
  beforeAll(() => waitForFreshWindow(), 45_000);

  const args = (subject: string) => ({
    p_action: "test",
    p_subject: subject,
    p_limit: 5,
    p_window_seconds: 86_400,
  });

  it("aynı anda gelen 20 istekten yalnızca 5'ine izin verir", async () => {
    const subject = randomUUID();
    const results = await Promise.all(
      Array.from({ length: 20 }, () =>
        admin.rpc("consume_rate_limit", args(subject)),
      ),
    );
    expect(results.every((r) => r.error === null)).toBe(true);
    expect(results.filter((r) => r.data === true)).toHaveLength(5);

    const other = await admin.rpc("consume_rate_limit", args(randomUUID()));
    expect(other.data).toBe(true);
  });

  it("süresi dolan sayacı siler", async () => {
    const subject = randomUUID();
    runSql(`insert into private.rate_limits values
      ('test', '${subject}', now() - interval '2 hours', now() - interval '1 hour', 5)`);
    await admin.rpc("consume_rate_limit", args(randomUUID())).throwOnError();
    expect(
      sql(`select 1 from private.rate_limits where subject = '${subject}'`),
    ).toEqual([]);
  });

  it("kullanıcı ve oturumsuz istek sayacı çağıramaz", async () => {
    for (const client of [userA.client, createPublicClient()]) {
      const { error } = await client.rpc("consume_rate_limit", args(userA.id));
      expect(error?.code).toBe("42501");
    }
  });
});
