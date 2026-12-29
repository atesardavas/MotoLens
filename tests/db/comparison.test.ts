import { randomUUID } from "node:crypto";

import { afterAll, beforeEach, expect, it, vi } from "vitest";

import { signIn } from "@/lib/server/auth-service";
import {
  CANDIDATE_PAGE_SIZE,
  getSelectedAnalyses,
  listCandidates,
} from "@/lib/server/comparison-service";

import {
  addAnalysis,
  addMotorcycle,
  admin,
  completeAnalysis,
  createTestUser,
  imageRow,
  motorcycle,
  removeTestUser,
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

async function addCompleted(
  user: TestUser,
  result: object = {},
  motorcycleId?: string,
) {
  const { id } = await addAnalysis(user, motorcycleId);
  await completeAnalysis(id, result);
  return id;
}

const NOT_FOUND = { data: null, error: "not_found" };

beforeEach(async () => {
  vi.restoreAllMocks();
  owner = await newUser();
  await actAs(owner);
});

afterAll(async () => {
  for (const user of users) await removeTestUser(user);
});

it("iki analiz istenen sırayla ve tek sorguda okunur", async () => {
  const first = await addCompleted(owner, { overall_risk: "high" });
  const { id: second } = await addAnalysis(owner);
  await admin
    .from("analysis_images")
    .insert([imageRow(owner.id, second, 0), imageRow(owner.id, second, 1)])
    .throwOnError();
  await completeAnalysis(second, {
    overall_risk: "low",
    evidence_quality: "poor",
  });

  const request = vi.spyOn(globalThis, "fetch");
  const { data } = await getSelectedAnalyses(owner.id, [
    second.toUpperCase(),
    first,
  ]);
  const urls = request.mock.calls.map(([target]) =>
    target instanceof Request ? target.url : String(target),
  );
  expect(urls.filter((url) => url.includes("/rest/v1/"))).toHaveLength(1);
  expect(data?.map(({ id }) => id)).toEqual([second, first]);
  expect(data?.[0].compared).toMatchObject({
    photoCount: 2,
    // K-41: zayıf fotoğrafla "düşük risk" görünmez.
    report: { overallRisk: "insufficient_evidence" },
    motorcycle: { modelYear: 2020, mileageKm: null, askingPrice: null },
  });
  expect(data?.[1].compared?.report.overallRisk).toBe("high");
});

it("biri başkasının, olmayan veya bozuk kimlikse sonuç aynıdır (T-01)", async () => {
  const own = await addCompleted(owner);
  const stranger = await newUser();
  const foreign = await addCompleted(stranger);
  for (const ids of [
    [own, foreign],
    [foreign, own],
    [foreign],
    [own, randomUUID()],
    [own, "bozuk"],
    [],
  ]) {
    expect(await getSelectedAnalyses(owner.id, ids)).toEqual(NOT_FOUND);
  }
  // Serviste yanlış kimlik verilse bile RLS korur.
  expect(await getSelectedAnalyses(stranger.id, [foreign])).toEqual(NOT_FOUND);
  expect((await listCandidates(stranger.id)).data?.items).toEqual([]);
  jar.clear();
  expect((await getSelectedAnalyses(owner.id, [own])).error).toBe("forbidden");
  expect((await listCandidates(owner.id)).error).toBe("forbidden");
});

it("tamamlanmamış veya bozuk rapor karşılaştırmaya verilmez", async () => {
  const { id: draft } = await addAnalysis(owner);
  const broken = await addCompleted(owner, { summary: "<b>bozuk</b>" });
  const { data } = await getSelectedAnalyses(owner.id, [draft, broken]);
  expect(data?.map(({ compared }) => compared)).toEqual([null, null]);
});

it("listede raporu olan her motosiklet bir kez, en son raporuyla vardır", async () => {
  const twice = (await addMotorcycle(owner)).id;
  const old = await addCompleted(owner, { overall_risk: "low" }, twice);
  await admin
    .from("analyses")
    .update({ completed_at: "2026-01-01T00:00:00Z" })
    .eq("id", old)
    .throwOnError();
  const latest = await addCompleted(owner, { overall_risk: "high" }, twice);
  await addAnalysis(owner, twice);
  await addAnalysis(owner); // yalnızca taslağı var
  const other = await addCompleted(owner);

  const { data } = await listCandidates(owner.id);
  expect(data?.items).toMatchObject([
    { id: other, overallRisk: "medium" },
    { id: latest, motorcycleId: twice, overallRisk: "high" },
  ]);
  expect(data?.hasNext).toBe(false);
});

it("liste 20'şer gelir; istek sayısı kayıtla artmaz, rapor çekilmez", async () => {
  const { data: motorcycles } = await owner.client
    .from("motorcycles")
    .insert(Array.from({ length: CANDIDATE_PAGE_SIZE + 1 }, () => motorcycle))
    .select("id")
    .throwOnError();
  const { data: analyses } = await admin
    .from("analyses")
    .insert(
      motorcycles.map(({ id }) => ({ owner_id: owner.id, motorcycle_id: id })),
    )
    .select("id")
    .throwOnError();
  await Promise.all(analyses.map(({ id }) => completeAnalysis(id)));

  const request = vi.spyOn(globalThis, "fetch");
  const first = await listCandidates(owner.id);
  const queries = request.mock.calls
    .map(([target]) =>
      decodeURIComponent(
        target instanceof Request ? target.url : String(target),
      ),
    )
    .filter((url) => url.includes("/rest/v1/"));
  expect(queries).toHaveLength(1);
  expect(queries[0]).not.toMatch(/result[,&)]|select=\*/);
  expect(first.data?.items).toHaveLength(CANDIDATE_PAGE_SIZE);
  expect(first.data?.hasNext).toBe(true);

  const second = await listCandidates(owner.id, 2);
  expect(second.data?.hasNext).toBe(false);
  const ids = [first, second].flatMap(
    ({ data }) => data?.items.map(({ id }) => id) ?? [],
  );
  expect(new Set(ids).size).toBe(CANDIDATE_PAGE_SIZE + 1);
});
