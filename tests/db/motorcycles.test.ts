import { randomUUID } from "node:crypto";

import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import type { MotorcycleInput } from "@/lib/motorcycle-schema";
import { signIn } from "@/lib/server/auth-service";
import {
  createMotorcycle,
  deleteMotorcycle,
  getMotorcycle,
  listMotorcycles,
  MOTORCYCLE_PAGE_SIZE,
  updateMotorcycle,
} from "@/lib/server/motorcycle-service";

import {
  addAnalysis,
  admin,
  createTestUser,
  motorcycle,
  type TestUser,
} from "./helpers";

const jar = vi.hoisted(() => new Map<string, string>());

// Next.js'in istek çerezleri yerine bellekte duran küçük bir kutu.
vi.mock("next/headers", () => ({
  cookies: async () => ({
    getAll: () => Array.from(jar, ([name, value]) => ({ name, value })),
    set: (name: string, value: string) =>
      value ? jar.set(name, value) : jar.delete(name),
  }),
}));

const input: MotorcycleInput = {
  vehicleType: "scooter",
  make: "Örnek Scooter",
  model: "S125",
  modelYear: 2021,
  engineType: "electric",
  mileageKm: 12500,
  askingPrice: 92000,
  currency: "EUR",
  listingUrl: "https://ilan.example.com/1",
  notes: "Fren sesi\nsorulacak",
};

let owner: TestUser;
let stranger: TestUser;

async function actAs(user: TestUser) {
  jar.clear();
  expect(await signIn(user)).toBe("ok");
}

async function create(): Promise<string> {
  const { data, error } = await createMotorcycle(owner.id, input);
  expect(error).toBeNull();
  return data?.id ?? "";
}

const readRow = async (id: string) =>
  (await admin.from("motorcycles").select("owner_id, make").eq("id", id)).data;

beforeAll(async () => {
  [owner, stranger] = await Promise.all([createTestUser(), createTestUser()]);
});

afterAll(async () => {
  for (const user of [owner, stranger]) {
    if (user) await admin.auth.admin.deleteUser(user.id);
  }
});

beforeEach(() => actAs(owner));
afterEach(() => vi.restoreAllMocks());

describe("kendi kaydı", () => {
  it("eklenir, okunur, değiştirilir ve silinir", async () => {
    const id = await create();
    expect((await getMotorcycle(owner.id, id)).data).toEqual({ id, ...input });

    const changed = { ...input, make: "Yeni", mileageKm: null, notes: null };
    expect((await updateMotorcycle(owner.id, id, changed)).data).toEqual({
      id,
    });
    expect((await getMotorcycle(owner.id, id)).data).toEqual({
      id,
      ...changed,
    });

    expect((await deleteMotorcycle(owner.id, id)).data).toEqual({ id });
    expect((await getMotorcycle(owner.id, id)).error).toBe("not_found");
    expect((await deleteMotorcycle(owner.id, id)).error).toBe("not_found");
  });

  it("ilan bağlantısı kaydedilirken ve okunurken açılmaz (T-17)", async () => {
    const request = vi.spyOn(globalThis, "fetch");
    const id = await create();
    await getMotorcycle(owner.id, id);
    await updateMotorcycle(owner.id, id, input);
    const supabase = new URL(process.env.SUPABASE_URL ?? "").origin;
    const origins = request.mock.calls.map(
      ([target]) =>
        new URL(target instanceof Request ? target.url : target).origin,
    );
    expect(origins.length).toBeGreaterThanOrEqual(3);
    expect(new Set(origins)).toEqual(new Set([supabase]));
  });

  it("analizi varken silinmez, analiz silinince silinir (K-13)", async () => {
    const id = await create();
    const analysis = await addAnalysis(owner, id);
    expect((await deleteMotorcycle(owner.id, id)).error).toBe("in_use");
    expect(await readRow(id)).toHaveLength(1);

    await admin.from("analyses").delete().eq("id", analysis.id).throwOnError();
    expect((await deleteMotorcycle(owner.id, id)).data).toEqual({ id });
  });
});

describe("başkasının kaydı (T-01)", () => {
  // Hem kendi kimliğiyle hem de kurbanın kimliğini vererek denenir: ilkini servis,
  // ikincisini RLS durdurur.
  it.each(["kendi kimliğiyle", "sahibin kimliğiyle"])(
    "%s okunamaz, değiştirilemez, silinemez",
    async (mode) => {
      const id = await create();
      await actAs(stranger);
      const claimedId = mode === "kendi kimliğiyle" ? stranger.id : owner.id;

      expect((await getMotorcycle(claimedId, id)).error).toBe("not_found");
      const changed = { ...input, make: "Ele geçirildi" };
      expect((await updateMotorcycle(claimedId, id, changed)).error).toBe(
        "not_found",
      );
      expect((await deleteMotorcycle(claimedId, id)).error).toBe("not_found");
      expect((await listMotorcycles(claimedId)).data?.items).toEqual([]);
      expect(await readRow(id)).toEqual([
        { owner_id: owner.id, make: input.make },
      ]);
    },
  );

  it("başkası adına kayıt eklenemez", async () => {
    const { data, error } = await createMotorcycle(stranger.id, input);
    expect(data).toBeNull();
    expect(error).toBe("forbidden");
  });

  it("oturumsuz istek hiçbir işlem yapamaz", async () => {
    const id = await create();
    jar.clear();
    const results = await Promise.all([
      listMotorcycles(owner.id),
      getMotorcycle(owner.id, id),
      createMotorcycle(owner.id, input),
      updateMotorcycle(owner.id, id, input),
      deleteMotorcycle(owner.id, id),
    ]);
    expect(results.map(({ error }) => error)).toEqual(
      Array(5).fill("forbidden"),
    );
  });
});

it("bozuk veya olmayan kimlik 'bulunamadı' olur", async () => {
  for (const id of ["1", "'; drop table motorcycles; --", "", randomUUID()]) {
    expect((await getMotorcycle(owner.id, id)).error).toBe("not_found");
    expect((await updateMotorcycle(owner.id, id, input)).error).toBe(
      "not_found",
    );
    expect((await deleteMotorcycle(owner.id, id)).error).toBe("not_found");
  }
});

it("liste sayfalıdır, en yeni en üsttedir ve tek sorgu kullanır", async () => {
  const user = await createTestUser();
  // created_at aynı olunca da sıra kimlikle sabittir; sayfalar kayıt yinelemez.
  await user.client
    .from("motorcycles")
    .insert(Array.from({ length: MOTORCYCLE_PAGE_SIZE + 1 }, () => motorcycle))
    .throwOnError();
  const newest = await user.client
    .from("motorcycles")
    .insert({ ...motorcycle, model: "En yeni" })
    .select("id")
    .single()
    .throwOnError();
  await actAs(user);

  const request = vi.spyOn(globalThis, "fetch");
  const first = await listMotorcycles(user.id, 1);
  expect(request).toHaveBeenCalledTimes(1);
  const second = await listMotorcycles(user.id, 2);
  const third = await listMotorcycles(user.id, 3);

  expect(first.data?.items).toHaveLength(MOTORCYCLE_PAGE_SIZE);
  expect(first.data?.items[0].id).toBe(newest.data.id);
  expect(first.data?.items[0]).not.toHaveProperty("notes");
  expect(first.data?.hasNext).toBe(true);
  expect(second.data?.items).toHaveLength(2);
  expect(second.data?.hasNext).toBe(false);
  expect(third.data).toEqual({ items: [], hasNext: false });
  const ids = [first, second].flatMap(
    ({ data }) => data?.items.map(({ id }) => id) ?? [],
  );
  expect(new Set(ids).size).toBe(MOTORCYCLE_PAGE_SIZE + 2);
  await admin.auth.admin.deleteUser(user.id);
});
