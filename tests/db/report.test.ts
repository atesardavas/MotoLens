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

import { GET } from "@/app/api/analyses/[id]/images/[imageId]/route";
import type { AnalysisInput } from "@/lib/server/ai/provider";
import { runAnalysis } from "@/lib/server/analysis-runner";
import { getAnalysis, startAnalysis } from "@/lib/server/analysis-service";
import { signIn } from "@/lib/server/auth-service";
import { deletePhoto, savePhoto } from "@/lib/server/photo-service";

import {
  addAnalysis,
  admin,
  BUCKET,
  createTestUser,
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

const report = {
  motorcycle_visible: true,
  summary: "Zincirde pas rengi var.",
  overall_risk: "medium",
  evidence_quality: "limited",
  findings: [
    {
      category: "corrosion",
      title: "Pas rengi",
      location: "Zincir",
      description: "Turuncu bir renk seçiliyor.",
      severity: "medium",
      confidence: "high",
      photo_index: 1,
      recommended_check: "Ustaya göster.",
    },
  ],
  not_assessable: Array.from({ length: 12 }, (_, index) => `Konu ${index}`),
  buyer_checklist: ["Bir ustaya göster."],
};

let owner: TestUser;
let stranger: TestUser;
let id: string;

async function actAs(user: TestUser) {
  jar.clear();
  expect(await signIn(user)).toBe("ok");
}

async function addPhoto(name: string) {
  const { data, error } = await savePhoto(owner.id, id, {
    full: Buffer.from(`tam-${name}`),
    preview: Buffer.from(`kucuk-${name}`),
  });
  if (error) throw new Error(error);
  return data.id;
}

/** Analizi AI yerine verilen sonuçla tamamlar; AI'a giden girdiyi döndürür. */
async function complete() {
  let sent: AnalysisInput | undefined;
  const { data, error } = await startAnalysis(owner.id, id);
  if (error) throw new Error(error);
  await runAnalysis(
    { ownerId: owner.id, analysisId: id, attempt: data.attempt },
    {
      name: "test",
      model: "test-1",
      analyze: async (input) => {
        sent = input;
        return {
          text: JSON.stringify(report),
          usage: { inputTokens: 1, outputTokens: 1, costUsd: 0 },
        };
      },
    },
  );
  if (!sent) throw new Error("AI çağrılmadı");
  return sent;
}

const openFull = (imageId: string, analysisId = id) =>
  GET(new Request("http://localhost"), {
    params: Promise.resolve({ id: analysisId, imageId }),
  });
const textOf = async (url: string | null | undefined) =>
  (await fetch(url ?? "")).text();

beforeAll(async () => {
  stranger = await createTestUser();
});

beforeEach(async () => {
  // Günlük sınır kullanıcı başınadır; her test yeni kullanıcıyla başlar.
  owner = await createTestUser();
  await actAs(owner);
  id = (await addAnalysis(owner)).id;
});

afterEach(async () => {
  vi.restoreAllMocks();
  runSql("delete from private.rate_limits where action = 'analysis-start-app'");
  const folder = `${owner.id}/${id}`;
  const bucket = admin.storage.from(BUCKET);
  const { data: files } = await bucket.list(folder);
  if (files?.length) {
    await bucket.remove(files.map(({ name }) => `${folder}/${name}`));
  }
  await admin.auth.admin.deleteUser(owner.id);
});

afterAll(async () => {
  if (stranger) await admin.auth.admin.deleteUser(stranger.id);
});

describe("raporun okunması", () => {
  it("aradan fotoğraf silinse de bulgu, AI'ın baktığı fotoğrafa gider", async () => {
    const first = await addPhoto("a");
    await addPhoto("b");
    const third = await addPhoto("c");
    expect((await deletePhoto(owner.id, id, first)).error).toBeNull();
    const sent = await complete();

    const { data } = await getAnalysis(owner.id, id);
    const index = data?.report?.findings[0].photoIndex ?? -1;
    // Sıra değerleri 1 ve 2'dir; bulgunun 1'i listedeki ikinci fotoğraftır.
    expect(data?.photos.map(({ sortOrder }) => sortOrder)).toEqual([1, 2]);
    expect(sent.photos[index].data.toString()).toBe("tam-c");
    expect(data?.photos[index].id).toBe(third);
    expect(await textOf(data?.photos[index].previewUrl)).toBe("kucuk-c");
    const full = await openFull(data?.photos[index].id ?? "");
    expect(await textOf(full.headers.get("location"))).toBe("tam-c");
  });

  it("17 maddelik sınır listesi okunur, tarih tamamlanma tarihidir", async () => {
    await addPhoto("a");
    await addPhoto("b");
    await complete();
    const { data } = await getAnalysis(owner.id, id);
    expect(data?.status).toBe("completed");
    expect(data?.report?.notAssessable).toHaveLength(17);
    expect(Date.parse(data?.completedAt ?? "")).toBeGreaterThan(0);
  });

  it("bozuk kayıt rapor olarak dönmez ve içeriği loga yazılmaz", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    await addPhoto("a");
    await admin
      .from("analyses")
      .update({
        status: "completed",
        completed_at: new Date().toISOString(),
        result: { ...report, summary: "<script>gizli</script>" },
      })
      .eq("id", id)
      .throwOnError();
    const { data } = await getAnalysis(owner.id, id);
    expect(data).toMatchObject({ status: "completed", report: null });
    expect(log).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(log.mock.calls)).not.toContain("gizli");
  });

  it("başkasının raporu bulunamaz (T-01)", async () => {
    await addPhoto("a");
    await addPhoto("b");
    await complete();
    await actAs(stranger);
    expect(await getAnalysis(stranger.id, id)).toEqual({
      data: null,
      error: "not_found",
    });
    // Serviste yanlış kimlik verilse bile RLS korur.
    expect((await getAnalysis(owner.id, id)).error).toBe("not_found");
  });
});

describe("tam boy fotoğraf", () => {
  it("kısa ömürlü bağlantıya yönlendirir, yanıt saklanmaz (T-15)", async () => {
    const response = await openFull(await addPhoto("a"));
    expect(response.status).toBe(302);
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    const url = new URL(response.headers.get("location") ?? "");
    expect(url.pathname).toContain(`/object/sign/${BUCKET}/`);
    const { iat, exp } = JSON.parse(
      Buffer.from(
        (url.searchParams.get("token") ?? "").split(".")[1],
        "base64url",
      ).toString(),
    ) as { iat: number; exp: number };
    expect(exp - iat).toBeLessThanOrEqual(600);
  });

  it("oturumsuz 401, başkası ve uyuşmayan kimlik 404 alır (T-01)", async () => {
    const photo = await addPhoto("a");
    const other = (await addAnalysis(owner)).id;
    for (const response of [
      await openFull(photo, other),
      await openFull(randomUUID()),
      await openFull("bozuk"),
      await openFull(photo, "bozuk"),
    ]) {
      expect(response.status).toBe(404);
    }
    await actAs(stranger);
    expect((await openFull(photo)).status).toBe(404);
    jar.clear();
    const signedOut = await openFull(photo);
    expect(signedOut.status).toBe(401);
    expect(signedOut.headers.get("location")).toBeNull();
  });
});
