import { afterAll, beforeEach, expect, it, vi } from "vitest";

import { signIn } from "@/lib/server/auth-service";
import {
  ANALYSIS_PAGE_SIZE,
  getAnalysis,
  listAnalyses,
} from "@/lib/server/analysis-service";
import { savePhoto } from "@/lib/server/photo-service";

import {
  addAnalysis,
  addMotorcycle,
  admin,
  completeAnalysis,
  createTestUser,
  removeTestUser,
  runSql,
  type TestUser,
} from "./helpers";

const jar = vi.hoisted(() => new Map<string, string>());

vi.mock("next/headers", () => ({
  cookies: async () => ({
    getAll: () => Array.from(jar, ([name, value]) => ({ name, value })),
    set: (name: string, value: string) =>
      value ? jar.set(name, value) : jar.delete(name),
  }),
  headers: async () => new Headers(),
}));

const users: TestUser[] = [];
let owner: TestUser;

async function actAs(user: TestUser) {
  jar.clear();
  expect(await signIn(user)).toBe("ok");
}

async function newUser() {
  const user = await createTestUser();
  users.push(user);
  return user;
}

const items = async (user = owner) => {
  const { data, error } = await listAnalyses(user.id);
  if (error) throw new Error(error);
  return data.items;
};

beforeEach(async () => {
  vi.restoreAllMocks();
  owner = await newUser();
  await actAs(owner);
});

afterAll(async () => {
  for (const user of users) await removeTestUser(user);
});

it("20'şer, en yeniden eskiye; istek sayısı kayıtla artmaz, rapor çekilmez", async () => {
  const motorcycle = await addMotorcycle(owner);
  await admin
    .from("analyses")
    .insert(
      Array.from({ length: ANALYSIS_PAGE_SIZE + 1 }, (_, index) => ({
        owner_id: owner.id,
        motorcycle_id: motorcycle.id,
        // İki kaydın zamanı aynıdır; sayfalar yine de kayıt yinelemez.
        created_at: new Date(Date.UTC(2026, 0, Math.max(index, 1))),
        // Bütün satırların süresi geçmiştir; tek sorguda "failed" olurlar.
        status: "pending" as const,
      })).map((row) => ({ ...row, created_at: row.created_at.toISOString() })),
    )
    .throwOnError();
  runSql(`do $$ begin
    set local session_replication_role = replica;
    update public.analyses set updated_at = now() - interval '301 seconds'
    where owner_id = '${owner.id}';
  end $$`);
  const draft = await addAnalysis(owner);
  expect(
    (
      await savePhoto(owner.id, draft.id, {
        full: Buffer.from("tam"),
        preview: Buffer.from("kucuk"),
      })
    ).error,
  ).toBeNull();

  const request = vi.spyOn(globalThis, "fetch");
  const first = await listAnalyses(owner.id);
  const urls = request.mock.calls.map(([target]) =>
    decodeURIComponent(target instanceof Request ? target.url : String(target)),
  );
  const queries = urls.filter((url) => url.includes("/rest/v1/"));
  expect(queries).toHaveLength(2); // liste + süresi geçenler
  expect(urls.filter((url) => url.includes("/storage/v1/"))).toHaveLength(1);
  expect(queries[0]).not.toMatch(/result[,&]|select=\*/);

  expect(first.data?.items).toHaveLength(ANALYSIS_PAGE_SIZE);
  expect(first.data?.hasNext).toBe(true);
  const [newest, ...rest] = first.data?.items ?? [];
  expect(newest).toMatchObject({
    id: draft.id,
    status: "draft",
    motorcycleName: "Test Marka T1",
    overallRisk: null,
  });
  expect(await (await fetch(newest.previewUrl ?? "")).text()).toBe("kucuk");
  expect(new Set(rest.map(({ status }) => status))).toEqual(
    new Set(["failed"]),
  );
  const dates = rest.map(({ createdAt }) => Date.parse(createdAt));
  expect(dates).toEqual([...dates].sort((a, b) => b - a));

  const second = await listAnalyses(owner.id, { page: 2 });
  expect(second.data).toMatchObject({ hasNext: false });
  expect(second.data?.items).toHaveLength(2);
  const ids = [first, second].flatMap(
    ({ data }) => data?.items.map(({ id }) => id) ?? [],
  );
  expect(new Set(ids).size).toBe(ANALYSIS_PAGE_SIZE + 2);
});

it("risk rozeti raporla aynıdır; zayıf fotoğrafla 'düşük risk' görünmez (K-41)", async () => {
  for (const [overall_risk, evidence_quality, shown] of [
    ["low", "good", "low"],
    ["low", "poor", "insufficient_evidence"],
    ["high", "poor", "high"],
    ["insufficient_evidence", "good", "insufficient_evidence"],
  ] as const) {
    const { id } = await addAnalysis(owner);
    await completeAnalysis(id, { overall_risk, evidence_quality });
    const listed = (await items()).find((item) => item.id === id);
    expect(listed).toMatchObject({ status: "completed", overallRisk: shown });
    const { data } = await getAnalysis(owner.id, id);
    expect(data?.report?.overallRisk).toBe(shown);
  }
  const { id } = await addAnalysis(owner);
  await completeAnalysis(id, { overall_risk: "<b>yok</b>" });
  expect((await items())[0]).toMatchObject({ id, overallRisk: null });
});

it("süresi geçmeyen iş sürer, yarım kalan silme ayrı görünür", async () => {
  const running = await addAnalysis(owner);
  await admin
    .from("analyses")
    .update({ status: "processing" })
    .eq("id", running.id)
    .throwOnError();
  const deleting = await addAnalysis(owner);
  await admin
    .from("analyses")
    .update({ status: "failed", error_code: "deleting" })
    .eq("id", deleting.id)
    .throwOnError();
  expect(await items()).toMatchObject([
    { id: deleting.id, status: "deleting" },
    { id: running.id, status: "processing" },
  ]);
});

it("başkasının geçmişi görünmez, oturumsuz istek reddedilir (T-01)", async () => {
  await addAnalysis(owner);
  const stranger = await newUser();
  await actAs(stranger);
  expect(await items(stranger)).toEqual([]);
  // Serviste yanlış kimlik verilse bile RLS korur.
  expect(await items(owner)).toEqual([]);
  jar.clear();
  expect((await listAnalyses(owner.id)).error).toBe("forbidden");
});
