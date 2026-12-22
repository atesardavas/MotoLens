import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  addAnalysis,
  addMotorcycle,
  admin,
  createPublicClient,
  createTestUser,
  imageRow,
  motorcycle,
  type TestUser,
} from "./helpers";

const DENIED = "42501";
const TABLES = [
  "profiles",
  "motorcycles",
  "analyses",
  "analysis_images",
] as const;

let userA: TestUser;
let userB: TestUser;
let motorcycleId: string;
let analysisId: string;
let imageId: string;

beforeAll(async () => {
  [userA, userB] = await Promise.all([createTestUser(), createTestUser()]);
  motorcycleId = (await addMotorcycle(userA)).id;
  analysisId = (await addAnalysis(userA, motorcycleId)).id;
  const { data } = await admin
    .from("analysis_images")
    .insert(imageRow(userA.id, analysisId))
    .select("id")
    .single()
    .throwOnError();
  imageId = data.id;
});

afterAll(async () => {
  for (const user of [userA, userB]) {
    if (user) await admin.auth.admin.deleteUser(user.id);
  }
});

describe("sahibi", () => {
  it.each(TABLES)("%s: yalnızca kendi satırını görür", async (table) => {
    const { data, error } = await userA.client.from(table).select("id");
    expect(error).toBeNull();
    const expected = {
      profiles: userA.id,
      motorcycles: motorcycleId,
      analyses: analysisId,
      analysis_images: imageId,
    }[table];
    expect(data).toEqual([{ id: expected }]);
  });

  it("görünen adını ve motosikletini günceller, motosiklet siler", async () => {
    const profile = await userA.client
      .from("profiles")
      .update({ display_name: "Deneme" })
      .eq("id", userA.id)
      .select("display_name");
    expect(profile.data).toEqual([{ display_name: "Deneme" }]);

    const extra = await addMotorcycle(userA);
    expect(extra.owner_id).toBe(userA.id);
    const updated = await userA.client
      .from("motorcycles")
      .update({ mileage_km: 12_500 })
      .eq("id", extra.id)
      .select("mileage_km");
    expect(updated.data).toEqual([{ mileage_km: 12_500 }]);
    const removed = await userA.client
      .from("motorcycles")
      .delete()
      .eq("id", extra.id)
      .select("id");
    expect(removed.data).toEqual([{ id: extra.id }]);
  });

  it("kendi analizini ekleyemez, değiştiremez, silemez (K-01)", async () => {
    const insert = await userA.client
      .from("analyses")
      .insert({ owner_id: userA.id, motorcycle_id: motorcycleId });
    const update = await userA.client
      .from("analyses")
      .update({ result: { sahte: true }, status: "completed" })
      .eq("id", analysisId);
    const remove = await userA.client
      .from("analyses")
      .delete()
      .eq("id", analysisId);
    expect([insert, update, remove].map((r) => r.error?.code)).toEqual([
      DENIED,
      DENIED,
      DENIED,
    ]);
    const { data } = await admin
      .from("analyses")
      .select("status, result")
      .eq("owner_id", userA.id);
    expect(data).toEqual([{ status: "draft", result: null }]);
  });

  it("kendi fotoğraf kaydını ekleyemez, değiştiremez, silemez (K-01)", async () => {
    const insert = await userA.client
      .from("analysis_images")
      .insert(imageRow(userA.id, analysisId, 1));
    const update = await userA.client
      .from("analysis_images")
      .update({ sort_order: 3 })
      .eq("id", imageId);
    const remove = await userA.client
      .from("analysis_images")
      .delete()
      .eq("id", imageId);
    expect([insert, update, remove].map((r) => r.error?.code)).toEqual([
      DENIED,
      DENIED,
      DENIED,
    ]);
  });

  it("kaydının sahibini, profil ekleme ve silmeyi değiştiremez", async () => {
    const owner = await userA.client
      .from("motorcycles")
      .update({ owner_id: userB.id })
      .eq("id", motorcycleId);
    const insert = await userA.client.from("profiles").insert({ id: userA.id });
    const remove = await userA.client
      .from("profiles")
      .delete()
      .eq("id", userA.id);
    expect([owner, insert, remove].map((r) => r.error?.code)).toEqual([
      DENIED,
      DENIED,
      DENIED,
    ]);
  });
});

describe("başka kullanıcı (çapraz erişim)", () => {
  it.each([
    ["profiles", () => userA.id],
    ["motorcycles", () => motorcycleId],
    ["analyses", () => analysisId],
    ["analysis_images", () => imageId],
  ] as const)("%s: kimliği bilse de okuyamaz", async (table, getId) => {
    const { data, error } = await userB.client
      .from(table)
      .select("id")
      .eq("id", getId());
    expect(error).toBeNull();
    expect(data).toEqual([]);
  });

  it("profili ve motosikleti güncelleyemez, motosikleti silemez", async () => {
    const profile = await userB.client
      .from("profiles")
      .update({ display_name: "Ele geçirildi" })
      .eq("id", userA.id)
      .select("id");
    const update = await userB.client
      .from("motorcycles")
      .update({ make: "Ele geçirildi" })
      .eq("id", motorcycleId)
      .select("id");
    const remove = await userB.client
      .from("motorcycles")
      .delete()
      .eq("id", motorcycleId)
      .select("id");
    expect([profile.data, update.data, remove.data]).toEqual([[], [], []]);

    const { data } = await admin
      .from("motorcycles")
      .select("make")
      .eq("id", motorcycleId);
    expect(data).toEqual([{ make: motorcycle.make }]);
  });

  it("başkası adına motosiklet ekleyemez", async () => {
    const { error } = await userB.client
      .from("motorcycles")
      .insert({ ...motorcycle, owner_id: userA.id });
    expect(error?.code).toBe(DENIED);
  });
});

describe("oturumsuz istek", () => {
  it.each(TABLES)("%s: okuma ve silme reddedilir", async (table) => {
    const client = createPublicClient();
    const read = await client.from(table).select("id");
    const remove = await client.from(table).delete().eq("id", userA.id);
    expect([read.error?.code, remove.error?.code]).toEqual([DENIED, DENIED]);
  });

  it("motosiklet ekleyemez", async () => {
    const { error } = await createPublicClient()
      .from("motorcycles")
      .insert({ ...motorcycle, owner_id: userA.id });
    expect(error?.code).toBe(DENIED);
  });
});
