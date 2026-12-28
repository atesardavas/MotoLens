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

import { startAnalysisAction } from "@/app/(uygulama)/analizler/actions";
import { GET } from "@/app/api/analyses/[id]/status/route";
import { startErrorMessages } from "@/lib/analysis";
import { dbErrorMessages } from "@/lib/db-errors";
import type { AIAnalysisProvider } from "@/lib/server/ai/provider";
import { runAnalysis } from "@/lib/server/analysis-runner";
import {
  getAnalysis,
  getAnalysisState,
  startAnalysis,
} from "@/lib/server/analysis-service";
import { signIn } from "@/lib/server/auth-service";
import { deleteAnalysis } from "@/lib/server/deletion-service";
import { deletePhoto, savePhoto } from "@/lib/server/photo-service";
import { hashUserId } from "@/lib/server/rate-limit";

import { waitForFreshWindow } from "../rate-limit-window";

import {
  addAnalysis,
  admin,
  BUCKET,
  createPublicClient,
  createTestUser,
  runSql,
  sql,
  storedFiles,
  type TestUser,
} from "./helpers";

const jar = vi.hoisted(() => new Map<string, string>());
const jobs = vi.hoisted(() => [] as (() => Promise<void>)[]);

vi.mock("next/headers", () => ({
  cookies: async () => ({
    getAll: () => Array.from(jar, ([name, value]) => ({ name, value })),
    set: (name: string, value: string) =>
      value ? jar.set(name, value) : jar.delete(name),
  }),
  headers: async () => new Headers(),
}));
// Yanıttan sonraki iş burada bekletilir; test onu kendisi çalıştırır.
vi.mock("next/server", () => ({
  after: (job: () => Promise<void>) => jobs.push(job),
}));
vi.mock("next/cache", () => ({ revalidatePath: () => {} }));

const report = {
  motorcycle_visible: true,
  summary: "Sağ grenajda çizik olabilir.",
  overall_risk: "medium",
  evidence_quality: "limited",
  findings: [],
  not_assessable: [],
  buyer_checklist: ["Bir ustaya göster."],
};
const usage = { inputTokens: 100, outputTokens: 10, costUsd: 0.01 };
const provider = (
  analyze: AIAnalysisProvider["analyze"] = async () => ({
    text: JSON.stringify(report),
    usage,
  }),
) => ({ name: "test", model: "test-1", analyze: vi.fn(analyze) });
const fast = { timeoutMs: 100, retryDelayMs: 0 };

const image = { full: Buffer.from("tam"), preview: Buffer.from("kucuk") };

const users: TestUser[] = [];
let owner: TestUser;
let stranger: TestUser;
let id: string;

async function newUser() {
  const user = await createTestUser();
  users.push(user);
  return user;
}

async function actAs(user: TestUser) {
  jar.clear();
  expect(await signIn(user)).toBe("ok");
}

/** Oturumdaki kullanıcı için fotoğraflı taslak */
async function addDraft(user: TestUser, photos = 1) {
  const draft = await addAnalysis(user);
  for (let index = 0; index < photos; index++) {
    expect((await savePhoto(user.id, draft.id, image)).error).toBeNull();
  }
  return draft.id;
}

async function start(analysisId = id, user = owner) {
  const { data, error } = await startAnalysis(user.id, analysisId);
  if (error) throw new Error(error);
  return { ownerId: user.id, analysisId, attempt: data.attempt };
}

const read = async (analysisId = id) =>
  (
    await admin
      .from("analyses")
      .select("*")
      .eq("id", analysisId)
      .single()
      .throwOnError()
  ).data;

/** updated_at tetikleyicisini kapatıp kaydı eskitir. */
const age = (analysisId: string, seconds: number) =>
  runSql(`do $$ begin
    set local session_replication_role = replica;
    update public.analyses
    set updated_at = now() - interval '${seconds} seconds' where id = '${analysisId}';
  end $$`);

const resetAppCounter = () =>
  runSql("delete from private.rate_limits where action = 'analysis-start-app'");

const status = (analysisId = id) =>
  GET(new Request("http://localhost") as never, {
    params: Promise.resolve({ id: analysisId }),
  });

const action = (analysisId = id) =>
  startAnalysisAction(analysisId, {}, new FormData());

beforeAll(async () => {
  stranger = await newUser();
});

beforeEach(async () => {
  // Günlük sınır kullanıcı başınadır; her test yeni kullanıcıyla başlar.
  owner = await newUser();
  await actAs(owner);
  id = await addDraft(owner);
  jobs.length = 0;
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

afterAll(async () => {
  resetAppCounter();
  for (const user of users) {
    const { data } = await admin
      .from("analyses")
      .select("id")
      .eq("owner_id", user.id);
    for (const row of data ?? []) {
      const folder = `${user.id}/${row.id}`;
      const files = (await admin.storage.from(BUCKET).list(folder)).data ?? [];
      if (files.length > 0) {
        await admin.storage
          .from(BUCKET)
          .remove(files.map(({ name }) => `${folder}/${name}`));
      }
    }
    await admin.auth.admin.deleteUser(user.id);
  }
});

describe("başlatma", () => {
  beforeAll(resetAppCounter);
  it("aynı anda gelen 8 istekten biri başlatır; tek hak kullanılır (T-09)", async () => {
    const results = await Promise.all(
      Array.from({ length: 8 }, () => startAnalysis(owner.id, id)),
    );
    expect(results.filter(({ error }) => error === null)).toHaveLength(1);
    expect(
      results.filter(({ error }) => error === "already_started"),
    ).toHaveLength(7);
    const job = results.find(({ data }) => data)!.data!;
    expect((await read()).updated_at).toBe(job.attempt);
  });

  it("başkasının, olmayan ve bozuk kimlikli analiz başlamaz (T-01)", async () => {
    await actAs(stranger);
    for (const target of [id, randomUUID(), "bozuk"]) {
      expect((await startAnalysis(stranger.id, target)).error).toBe(
        "not_found",
      );
    }
    // Serviste sahibinin kimliği verilse bile oturum başkasınınsa RLS korur.
    expect((await startAnalysis(owner.id, id)).error).toBe("not_found");
    // Servis atlansa da fonksiyon sahibi kontrol eder.
    const { data } = await admin
      .rpc("start_analysis", {
        p_owner_id: stranger.id,
        p_analysis_id: id,
        p_subject: "test",
        p_user_daily_limit: 5,
        p_app_daily_limit: 100,
        p_stale_seconds: 300,
      })
      .single()
      .throwOnError();
    expect(data.outcome).toBe("not_found");
    expect((await read()).status).toBe("draft");
  });

  it("kullanıcı fonksiyonu doğrudan çağıramaz (K-01)", async () => {
    const args = {
      p_owner_id: owner.id,
      p_analysis_id: id,
      p_subject: "test",
      p_user_daily_limit: 100,
      p_app_daily_limit: 100,
      p_stale_seconds: 300,
    };
    for (const client of [owner.client, createPublicClient()]) {
      const { error } = await client.rpc("start_analysis", args);
      expect(error?.code).toBe("42501");
    }
    expect((await read()).status).toBe("draft");
  });

  it("fotoğrafsız taslak başlamaz", async () => {
    const empty = await addDraft(owner, 0);
    expect((await startAnalysis(owner.id, empty)).error).toBe("no_photos");
    expect((await read(empty)).status).toBe("draft");
  });

  it("aynı anda iki analiz çalışmaz; takılan iş yenisini engellemez", async () => {
    const other = await addDraft(owner);
    const results = await Promise.all([
      startAnalysis(owner.id, id),
      startAnalysis(owner.id, other),
    ]);
    expect(results.map(({ error }) => error).sort()).toEqual(["busy", null]);
    const [running, waiting] = results[0].error ? [other, id] : [id, other];
    age(running, 301);
    expect((await startAnalysis(owner.id, waiting)).error).toBeNull();
  });

  it(
    "günde 5'ten fazlası başlamaz; analiz silinince hak geri gelmez (T-09)",
    { timeout: 60_000 },
    async () => {
      await waitForFreshWindow();
      for (let turn = 0; turn < 5; turn++) {
        const analysisId = turn === 0 ? id : await addDraft(owner);
        await runAnalysis(await start(analysisId), provider());
        await admin
          .from("analyses")
          .delete()
          .eq("id", analysisId)
          .throwOnError();
      }
      const extra = await addDraft(owner);
      expect((await startAnalysis(owner.id, extra)).error).toBe("user_limit");
      expect((await read(extra)).status).toBe("draft");
    },
  );

  it("uygulama sınırı doluysa kullanıcının hakkı da harcanmaz", async () => {
    resetAppCounter();
    const subject = randomUUID();
    const call = async (analysisId: string, appLimit: number) =>
      (
        await admin
          .rpc("start_analysis", {
            p_owner_id: owner.id,
            p_analysis_id: analysisId,
            p_subject: subject,
            p_user_daily_limit: 5,
            p_app_daily_limit: appLimit,
            p_stale_seconds: 300,
          })
          .single()
          .throwOnError()
      ).data.outcome;
    expect(await call(id, 1)).toBe("started");
    await admin
      .from("analyses")
      .update({ status: "failed", error_code: "timeout" })
      .eq("id", id)
      .throwOnError();
    expect(await call(id, 1)).toBe("app_limit");
    expect(
      sql(`select request_count as n from private.rate_limits
           where action = 'analysis-start' and subject = '${subject}'`),
    ).toEqual([{ n: 1 }]);
    resetAppCounter();
  });
});

describe("fotoğraf silme ile başlatma aynı anda", () => {
  beforeAll(resetAppCounter);
  const files = async (analysisId: string) =>
    (await admin.storage.from(BUCKET).list(`${owner.id}/${analysisId}`)).data ??
    [];
  const photoIds = async (analysisId: string) =>
    (
      await admin
        .from("analysis_images")
        .select("id")
        .eq("analysis_id", analysisId)
        .order("sort_order")
        .throwOnError()
    ).data.map((row) => row.id);

  it("dosyalar silinirken analiz başlamaz; silme bitince başlar", async () => {
    await savePhoto(owner.id, id, image);
    const [first] = await photoIds(id);
    const real = globalThis.fetch;
    let during: string | null = "çağrılmadı";
    vi.spyOn(globalThis, "fetch").mockImplementation(async (url, init) => {
      if (init?.method === "DELETE" && String(url).includes("/storage/")) {
        vi.restoreAllMocks();
        during = (await startAnalysis(owner.id, id)).error;
      }
      return real(url, init);
    });
    expect((await deletePhoto(owner.id, id, first)).error).toBeNull();
    expect(during).toBe("photo_deleting");
    expect((await startAnalysis(owner.id, id)).error).toBeNull();
    expect(await photoIds(id)).toHaveLength(1);
    expect(await files(id)).toHaveLength(2);
  });

  it("dosya silinemezse analiz, silme tamamlanana kadar başlamaz", async () => {
    await savePhoto(owner.id, id, image);
    const [first] = await photoIds(id);
    const real = globalThis.fetch;
    vi.spyOn(globalThis, "fetch").mockImplementation((url, init) =>
      init?.method === "DELETE" && String(url).includes("/storage/")
        ? Promise.resolve(Response.json({ message: "x" }, { status: 500 }))
        : real(url, init),
    );
    expect((await deletePhoto(owner.id, id, first)).error).toBe("server");
    vi.restoreAllMocks();
    expect((await startAnalysis(owner.id, id)).error).toBe("photo_deleting");
    expect((await deletePhoto(owner.id, id, first)).error).toBeNull();
    expect((await startAnalysis(owner.id, id)).error).toBeNull();
  });

  it("analiz, sahiplik kontrolünden sonra başlarsa dosyaya dokunulmaz", async () => {
    const [first] = await photoIds(id);
    const real = globalThis.fetch;
    vi.spyOn(globalThis, "fetch").mockImplementation(async (url, init) => {
      // deletePhoto taslağı okudu; işareti yazmak üzere.
      if (init?.method === "PATCH") {
        vi.restoreAllMocks();
        expect((await startAnalysis(owner.id, id)).error).toBeNull();
      }
      return real(url, init);
    });
    expect((await deletePhoto(owner.id, id, first)).error).toBe("not_draft");
    expect((await read()).status).toBe("pending");
    expect(await files(id)).toHaveLength(2);
  });

  it("gerçekten aynı anda: başlayan analizin her fotoğrafının dosyası vardır", async () => {
    const outcomes = new Set<string>();
    for (let round = 0; round < 12; round++) {
      const analysisId = await addDraft(owner, 2);
      const [first] = await photoIds(analysisId);
      const [removed] = await Promise.all([
        deletePhoto(owner.id, analysisId, first),
        // Zamanlamayı her turda biraz kaydırır.
        new Promise((resolve) => setTimeout(resolve, round * 3)).then(() =>
          admin
            .rpc("start_analysis", {
              p_owner_id: owner.id,
              p_analysis_id: analysisId,
              p_subject: randomUUID(),
              p_user_daily_limit: 100,
              p_app_daily_limit: 10_000,
              p_stale_seconds: 300,
            })
            .throwOnError(),
        ),
      ]);
      const row = await read(analysisId);
      const count = (await photoIds(analysisId)).length;
      outcomes.add(`${row.status}:${removed.error ?? "silindi"}`);
      expect(await files(analysisId)).toHaveLength(count * 2);
      if (row.status === "pending") {
        await admin.from("analyses").delete().eq("id", analysisId);
      }
    }
    // Hangi sıranın kaç kez olduğu makineye bağlıdır; kural hepsinde geçerlidir.
    for (const outcome of outcomes) {
      expect([
        "draft:silindi",
        "pending:silindi",
        "pending:not_draft",
      ]).toContain(outcome);
    }
  });
});

describe("analiz silme ile AI işi aynı anda", () => {
  beforeAll(resetAppCounter);
  const exists = async (analysisId: string) =>
    (
      await admin
        .from("analyses")
        .select("id")
        .eq("id", analysisId)
        .throwOnError()
    ).data.length > 0;

  it("çalışan analiz silinince geç gelen sonuç yazılmaz", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    let answer = () => {};
    const held = new Promise<void>((resolve) => (answer = resolve));
    const slow = provider(async () => {
      await held;
      return { text: JSON.stringify(report), usage };
    });
    const job = runAnalysis(await start(), slow);
    await vi.waitFor(() => expect(slow.analyze).toHaveBeenCalled());

    // Silme yarıda kalsa bile sonuç bu kayda yazılmaz.
    const real = globalThis.fetch;
    const broken = vi
      .spyOn(globalThis, "fetch")
      .mockImplementation((input, init) =>
        init?.method === "DELETE" && String(input).includes("/storage/v1/")
          ? Promise.resolve(Response.json({ message: "test" }, { status: 500 }))
          : real(input, init),
      );
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect((await deleteAnalysis(owner.id, id)).error).toBe("incomplete");
    broken.mockRestore();
    answer();
    await job;
    expect(warn).toHaveBeenCalledWith("[analiz] geç gelen sonuç yazılmadı");
    expect(await read()).toMatchObject({ status: "failed", result: null });

    expect((await deleteAnalysis(owner.id, id)).error).toBeNull();
    expect(await exists(id)).toBe(false);
  });

  it("silme ile başlatma çakışırsa kayıt ve dosya kalmaz", async () => {
    for (let round = 0; round < 5; round++) {
      const target = await addDraft(owner);
      const [deleted, started] = await Promise.all([
        deleteAnalysis(owner.id, target),
        startAnalysis(owner.id, target),
      ]);
      expect(deleted.error).toBeNull();
      expect(await exists(target)).toBe(false);
      if (started.error === null) {
        const analyze = vi.fn();
        await runAnalysis(
          {
            ownerId: owner.id,
            analysisId: target,
            attempt: started.data.attempt,
          },
          { name: "test", model: "test-1", analyze },
        );
        expect(analyze).not.toHaveBeenCalled();
      }
    }
    expect(storedFiles(owner.id).every((name) => name.includes(id))).toBe(true);
  });

  it("silme, durum okunduktan sonra başlarsa analiz yine başlamaz; hak harcanmaz", async () => {
    // Silme işareti, servisin kontrolü ile veritabanı işlemi arasına düşer.
    const real = globalThis.fetch;
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      if (String(input).includes("/rpc/start_analysis")) {
        vi.restoreAllMocks();
        await admin
          .from("analyses")
          .update({ status: "failed", error_code: "deleting" })
          .eq("id", id)
          .throwOnError();
      }
      return real(input, init);
    });
    expect((await startAnalysis(owner.id, id)).error).toBe("deleting");
    expect(await read()).toMatchObject({
      status: "failed",
      error_code: "deleting",
    });
    expect(
      sql(
        `select 1 from private.rate_limits where action = 'analysis-start' and subject = '${hashUserId(owner.id)}'`,
      ),
    ).toEqual([]);
  });

  it("silinen analiz günlük hakkı geri vermez", async () => {
    const used = () =>
      sql(
        `select request_count as count from private.rate_limits where action = 'analysis-start' and subject = '${hashUserId(owner.id)}'`,
      )[0].count;
    expect((await startAnalysis(owner.id, id)).error).toBeNull();
    expect(used()).toBe(1);
    expect((await deleteAnalysis(owner.id, id)).error).toBeNull();
    expect(used()).toBe(1);
  });
});

describe("AI işi", () => {
  beforeAll(resetAppCounter);
  it("rapor, ücret ve süre kaydedilir; bütün fotoğraflar sırayla gider", async () => {
    await savePhoto(owner.id, id, { ...image, full: Buffer.from("ikinci") });
    const ai = provider();
    await runAnalysis(await start(), ai);
    const row = await read();
    expect(row).toMatchObject({
      status: "completed",
      provider: "test",
      model: "test-1",
      input_tokens: 100,
      output_tokens: 10,
      cost_usd: 0.01,
      error_code: null,
      result: { overall_risk: "medium" },
    });
    expect(row.ai_duration_ms).toBeGreaterThanOrEqual(0);
    const [input] = ai.analyze.mock.calls[0];
    expect(input.photos.map(({ data }) => data.toString())).toEqual([
      "tam",
      "ikinci",
    ]);
    // Not, fiyat ve ilan bağlantısı sağlayıcıya gitmez (en az veri).
    expect(Object.keys(input.vehicle).sort()).toEqual([
      "engineType",
      "make",
      "mileageKm",
      "model",
      "modelYear",
      "vehicleType",
    ]);
  });

  it("bozuk JSON ve sınır dışı değer 'completed' olmaz; tekrar denenince ücret toplanır", async () => {
    const finding = {
      category: "wear",
      title: "a",
      location: "b",
      description: "c",
      severity: "low",
      confidence: "low",
      photo_index: 1, // tek fotoğraf var
      recommended_check: "d",
    };
    for (const text of [
      "{",
      JSON.stringify({ ...report, findings: [finding] }),
    ]) {
      await runAnalysis(
        await start(),
        provider(async () => ({ text, usage })),
        fast,
      );
      expect(await read()).toMatchObject({
        status: "failed",
        error_code: "invalid_output",
        result: null,
      });
    }
    await runAnalysis(await start(), provider());
    // 2 × 2 geçersiz çağrı + 1 başarılı çağrı
    expect(await read()).toMatchObject({
      status: "completed",
      input_tokens: 500,
      cost_usd: 0.05,
    });
  });

  it("zaman aşımı 'failed' olur ve fotoğraflar durur", async () => {
    await runAnalysis(
      await start(),
      provider(() => new Promise(() => {})),
      fast,
    );
    expect(await read()).toMatchObject({
      status: "failed",
      error_code: "timeout",
    });
    expect((await getAnalysis(owner.id, id)).data?.errorCode).toBe("timeout");
  });

  it("dosyası olmayan fotoğrafla sağlayıcı çağrılmaz", async () => {
    const { data } = await admin
      .from("analysis_images")
      .select("storage_path")
      .eq("analysis_id", id)
      .single()
      .throwOnError();
    await admin.storage.from(BUCKET).remove([data.storage_path]);
    const ai = provider();
    await runAnalysis(await start(), ai);
    expect(ai.analyze).not.toHaveBeenCalled();
    expect((await read()).error_code).toBe("photo_missing");
  });

  it("aynı deneme iki kez çalıştırılırsa sağlayıcı bir kez çağrılır", async () => {
    const job = await start();
    const ai = provider();
    await Promise.all([runAnalysis(job, ai), runAnalysis(job, ai)]);
    expect(ai.analyze).toHaveBeenCalledTimes(1);
  });

  it("geç gelen eski sonuç yeni denemeye ve silinen kayda yazılmaz (K-10)", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    let answer = () => {};
    const held = new Promise<void>((resolve) => (answer = resolve));
    const slow = provider(async () => {
      await held;
      return { text: JSON.stringify(report), usage };
    });
    const first = runAnalysis(await start(), slow);
    await vi.waitFor(() => expect(slow.analyze).toHaveBeenCalled());

    age(id, 301);
    expect((await getAnalysisState(owner.id, id)).data).toEqual({
      status: "failed",
      errorCode: "stalled",
    });
    const second = await start();
    answer();
    await first;
    expect(await read()).toMatchObject({ status: "pending", result: null });

    await admin.from("analyses").delete().eq("id", id).throwOnError();
    const ai = provider();
    await runAnalysis(second, ai);
    expect(ai.analyze).not.toHaveBeenCalled();
  });
});

describe("durum sorgusu", () => {
  beforeAll(resetAppCounter);
  it("sahibi yalnızca durumu görür; yanıt saklanmaz", async () => {
    await start();
    const response = await status();
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect(await response.json()).toEqual({ status: "pending" });
  });

  it("oturumsuz 401; başkası, olmayan ve bozuk kimlik 404 alır", async () => {
    jar.clear();
    expect((await status()).status).toBe(401);
    await actAs(stranger);
    for (const target of [id, randomUUID(), "bozuk"]) {
      expect((await status(target)).status).toBe(404);
    }
  });

  it("süresi geçen kayıt 'failed' olur, geçmeyen kalır (T-2)", async () => {
    await start();
    age(id, 290);
    expect((await getAnalysisState(owner.id, id)).data?.status).toBe("pending");
    age(id, 301);
    expect(await (await status()).json()).toEqual({ status: "failed" });
    expect((await read()).error_code).toBe("stalled");
  });

  it("başkası takılan kaydı değiştiremez", async () => {
    await start();
    age(id, 301);
    await actAs(stranger);
    expect((await status()).status).toBe(404);
    expect((await read()).status).toBe("pending");
  });
});

describe("server action", () => {
  beforeAll(resetAppCounter);
  beforeEach(() => {
    vi.stubEnv("AI_PROVIDER", "mock");
    vi.stubEnv("VERCEL", "");
  });

  it("AI işini beklemeden döner; iş sonra tamamlanır", async () => {
    expect((await action()).error).toBeUndefined();
    expect((await read()).status).toBe("pending");
    expect(jobs).toHaveLength(1);
    await jobs[0]();
    expect(await read()).toMatchObject({ status: "completed", model: "mock" });
  });

  it("çift tıklamada tek iş başlar, ikincisi nedenini yazar", async () => {
    const states = await Promise.all([action(), action()]);
    expect(jobs).toHaveLength(1);
    expect(states.map(({ error }) => error).filter(Boolean)).toEqual([
      startErrorMessages.already_started,
    ]);
  });

  it("oturumsuz istek girişe gider, başkası 'bulunamadı' alır; iş başlamaz", async () => {
    jar.clear();
    await expect(action()).rejects.toThrow("NEXT_REDIRECT");
    await actAs(stranger);
    for (const target of [id, "bozuk"]) {
      expect((await action(target)).error).toEqual(dbErrorMessages.not_found);
    }
    expect(jobs).toHaveLength(0);
    expect((await read()).status).toBe("draft");
  });

  it("sağlayıcı ayarlı değilse başlamaz ve hak harcanmaz", async () => {
    vi.stubEnv("AI_PROVIDER", "");
    expect((await action()).error).toEqual(startErrorMessages.not_configured);
    expect((await read()).status).toBe("draft");
    expect(jobs).toHaveLength(0);
  });
});
