import { randomUUID } from "node:crypto";

import {
  afterAll,
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  deleteAnalysisAction,
  startAnalysisAction,
} from "@/app/(uygulama)/analizler/actions";
import { deleteAccountAction } from "@/app/(uygulama)/profil/actions";
import { deletionErrorMessages, startErrorMessages } from "@/lib/analysis";
import { dbErrorMessages } from "@/lib/db-errors";
import { getAnalysis } from "@/lib/server/analysis-service";
import { signIn } from "@/lib/server/auth-service";
import {
  deleteAccount,
  deleteAnalysis,
  deleteMotorcycle,
} from "@/lib/server/deletion-service";
import { savePhoto } from "@/lib/server/photo-service";

import { waitForFreshWindow } from "../rate-limit-window";

import {
  addAnalysis,
  addMotorcycle,
  admin,
  BUCKET,
  completeAnalysis,
  createPublicClient,
  createTestUser,
  removeTestUser,
  sql,
  storedFiles,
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
vi.mock("next/server", () => ({ after: () => {} }));
vi.mock("next/cache", () => ({ revalidatePath: () => {} }));

const image = { full: Buffer.from("tam"), preview: Buffer.from("kucuk") };

const users: TestUser[] = [];
let owner: TestUser;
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

/** Oturumdaki kullanıcı için tek fotoğraflı taslak (iki dosya) */
async function addDraft(user = owner, motorcycleId?: string) {
  const draft = await addAnalysis(user, motorcycleId);
  expect((await savePhoto(user.id, draft.id, image)).error).toBeNull();
  return draft.id;
}

const read = async (analysisId = id) =>
  (
    await admin
      .from("analyses")
      .select("status, error_code, result")
      .eq("id", analysisId)
      .maybeSingle()
      .throwOnError()
  ).data;

type Rule = (method: string, url: string) => boolean;

/** Eşleşen istekleri hataya çevirir; diğer istekler gerçektir. */
function breakRequests(matches: Rule) {
  const real = globalThis.fetch;
  return vi.spyOn(globalThis, "fetch").mockImplementation((input, init) => {
    const url = input instanceof Request ? input.url : String(input);
    return matches(init?.method ?? "GET", url)
      ? Promise.resolve(Response.json({ message: "test" }, { status: 500 }))
      : real(input, init);
  });
}
const listing: Rule = (_, url) => url.includes("/object/list/");
const removing: Rule = (method, url) =>
  method === "DELETE" && url.includes("/storage/v1/");
const deletingRow: Rule = (method, url) =>
  method === "DELETE" && url.includes("/rest/v1/analyses");

/** Silme hatasının logu; kişisel bilgi içermemelidir. */
const watchLog = () =>
  vi.spyOn(console, "error").mockImplementation(() => undefined);

function expectPrivateLog(log: ReturnType<typeof watchLog>) {
  const text = JSON.stringify(log.mock.calls);
  for (const secret of [owner.id, owner.email, owner.password, id]) {
    expect(text).not.toContain(secret);
  }
}

beforeEach(async () => {
  owner = await newUser();
  await actAs(owner);
  id = await addDraft();
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

afterAll(async () => {
  for (const user of users) await removeTestUser(user);
});

describe("analiz silme", () => {
  it("rapor, kayıtlar ve bütün dosyalar gider; eski bağlantı çalışmaz", async () => {
    const other = await addDraft();
    await completeAnalysis(id);
    const before = await getAnalysis(owner.id, id);
    const previewUrl = before.data?.photos[0].previewUrl ?? "";
    expect((await fetch(previewUrl)).ok).toBe(true);

    expect(await deleteAnalysis(owner.id, id)).toEqual({ error: null });

    expect((await getAnalysis(owner.id, id)).error).toBe("not_found");
    expect((await fetch(previewUrl)).ok).toBe(false);
    const { data: images } = await admin
      .from("analysis_images")
      .select("analysis_id")
      .eq("owner_id", owner.id)
      .throwOnError();
    // Diğer analiz ve dosyaları durur.
    expect(images).toEqual([{ analysis_id: other }]);
    const files = storedFiles(owner.id);
    expect(files).toHaveLength(2);
    expect(files.every((name) => name.includes(other))).toBe(true);
    expect((await deleteAnalysis(owner.id, id)).error).toBe("not_found");
  });

  it("kaydı olmayan dosyalar da, tek liste sayfasından çoksa da silinir", async () => {
    const bucket = admin.storage.from(BUCKET);
    const uploads = await Promise.all(
      Array.from({ length: 105 }, (_, index) =>
        bucket.upload(
          // Biri alt klasörde
          `${owner.id}/${id}/${index === 0 ? "alt/" : ""}${randomUUID()}.webp`,
          "x",
          { contentType: "image/webp" },
        ),
      ),
    );
    expect(uploads.every(({ error }) => error === null)).toBe(true);
    expect(storedFiles(owner.id)).toHaveLength(107);
    expect((await deleteAnalysis(owner.id, id)).error).toBeNull();
    expect(storedFiles(owner.id)).toEqual([]);
  });

  it("başkası ve oturumsuz istek silemez (T-01)", async () => {
    const stranger = await newUser();
    await actAs(stranger);
    // İlkini servis, sahibin kimliği verilen ikincisini RLS durdurur.
    for (const claimed of [stranger.id, owner.id]) {
      expect((await deleteAnalysis(claimed, id)).error).toBe("not_found");
    }
    expect((await deleteAnalysisAction(id, 1)).error).toEqual(
      dbErrorMessages.not_found,
    );
    expect((await deleteAnalysisAction("bozuk", 1)).error).toEqual(
      dbErrorMessages.not_found,
    );
    jar.clear();
    expect((await deleteAnalysis(owner.id, id)).error).toBe("forbidden");
    await expect(deleteAnalysisAction(id, 1)).rejects.toThrow("NEXT_REDIRECT");
    expect((await read())?.status).toBe("draft");
    expect(storedFiles(owner.id)).toHaveLength(2);
  });

  it.each([
    ["dosyalar listelenemezse", listing, 2],
    ["dosyalar silinemezse", removing, 2],
    ["kayıt silinemezse", deletingRow, 0],
  ])(
    "%s kayıt kalır, yeniden denenince silinir (T-14)",
    async (_, rule, left) => {
      const log = watchLog();
      const broken = breakRequests(rule);
      expect((await deleteAnalysisAction(id, 1)).error).toEqual(
        deletionErrorMessages.analysis,
      );
      broken.mockRestore();
      expectPrivateLog(log);
      expect(await read()).toMatchObject({
        status: "failed",
        error_code: "deleting",
      });
      expect(storedFiles(owner.id)).toHaveLength(left);

      // Dosyaları eksik olabilecek kayıt yeniden başlatılamaz ve hak harcanmaz.
      vi.stubEnv("AI_PROVIDER", "mock");
      vi.stubEnv("VERCEL", "");
      expect((await startAnalysisAction(id, {}, new FormData())).error).toEqual(
        startErrorMessages.deleting,
      );

      await expect(deleteAnalysisAction(id, 1)).rejects.toThrow(
        "NEXT_REDIRECT",
      );
      expect(await read()).toBeNull();
      expect(storedFiles(owner.id)).toEqual([]);
    },
  );

  it("dosyalar silinemezse tamamlanmış rapor olduğu gibi kalır", async () => {
    await completeAnalysis(id);
    watchLog();
    const broken = breakRequests(removing);
    expect((await deleteAnalysis(owner.id, id)).error).toBe("incomplete");
    broken.mockRestore();
    expect((await getAnalysis(owner.id, id)).data?.report).not.toBeNull();
    expect((await deleteAnalysis(owner.id, id)).error).toBeNull();
  });

  it("silme sürerken biten yükleme kayıt ve dosya bırakmaz", async () => {
    // Yükleme taslağı görür; dosyaları yazmadan önce analiz silinir.
    const real = globalThis.fetch;
    let release = () => {};
    let reached = () => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    const uploading = new Promise<void>((resolve) => (reached = resolve));
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      if (
        init?.method === "POST" &&
        /\/object\/analysis-images/.test(String(input))
      ) {
        reached();
        await held;
      }
      return real(input, init);
    });
    const upload = savePhoto(owner.id, id, image);
    await uploading;
    expect((await deleteAnalysis(owner.id, id)).error).toBeNull();
    release();
    expect((await upload).error).toBe("not_found");
    expect(storedFiles(owner.id)).toEqual([]);
  });
});

describe("analizi olan motosikleti silme (K-13)", () => {
  it("önce analizler, sonra motosiklet; dosya silinemezse motosiklet kalır", async () => {
    const { id: motorcycleId } = await addMotorcycle(owner);
    const first = await addDraft(owner, motorcycleId);
    await completeAnalysis(first);
    const second = await addDraft(owner, motorcycleId);
    const exists = async () =>
      (
        await admin
          .from("motorcycles")
          .select("id")
          .eq("id", motorcycleId)
          .throwOnError()
      ).data.length;

    watchLog();
    const broken = breakRequests(
      (method, url) => removing(method, url) || listing(method, url),
    );
    expect((await deleteMotorcycle(owner.id, motorcycleId)).error).toBe(
      "incomplete",
    );
    broken.mockRestore();
    expect(await exists()).toBe(1);

    const stranger = await newUser();
    await actAs(stranger);
    expect((await deleteMotorcycle(stranger.id, motorcycleId)).error).toBe(
      "not_found",
    );
    expect(await exists()).toBe(1);

    await actAs(owner);
    expect((await deleteMotorcycle(owner.id, motorcycleId)).error).toBeNull();
    expect(await exists()).toBe(0);
    expect(await read(first)).toBeNull();
    expect(await read(second)).toBeNull();
    expect(storedFiles(owner.id)).toHaveLength(2); // diğer motosikletin taslağı
  });
});

describe("hesap silme (K-04)", () => {
  const form = (fields: Record<string, string>) => {
    const data = new FormData();
    for (const [name, value] of Object.entries(fields)) data.set(name, value);
    return data;
  };
  const rowCounts = (userId: string) =>
    sql(`select
      (select count(*) from auth.users where id = '${userId}')::int as users,
      (select count(*) from auth.sessions where user_id = '${userId}')::int as sessions,
      (select count(*) from public.profiles where id = '${userId}')::int as profiles,
      (select count(*) from public.motorcycles where owner_id = '${userId}')::int as motorcycles,
      (select count(*) from public.analyses where owner_id = '${userId}')::int as analyses,
      (select count(*) from public.analysis_images where owner_id = '${userId}')::int as images`)[0];

  it("kayıtlar ve dosyalar kalmaz, oturum kapanır, başkasına dokunulmaz", async () => {
    const other = await newUser();
    await actAs(other);
    await addDraft(other);
    const untouched = rowCounts(other.id);

    await actAs(owner);
    await completeAnalysis(await addDraft());
    await admin.storage
      .from(BUCKET)
      .upload(`${owner.id}/${randomUUID()}/${randomUUID()}.webp`, "x", {
        contentType: "image/webp",
      });
    // Formda gönderilen kimlik ve e-posta yok sayılır.
    await expect(
      deleteAccountAction(
        form({ password: owner.password, id: other.id, email: other.email }),
      ),
    ).rejects.toThrow("NEXT_REDIRECT");

    expect(rowCounts(owner.id)).toEqual({
      users: 0,
      sessions: 0,
      profiles: 0,
      motorcycles: 0,
      analyses: 0,
      images: 0,
    });
    expect(storedFiles(owner.id)).toEqual([]);
    expect([...jar.values()].filter(Boolean)).toEqual([]);
    const { email, password } = owner;
    const again = await createPublicClient().auth.signInWithPassword({
      email,
      password,
    });
    expect(again.error?.code).toBe("invalid_credentials");
    expect(rowCounts(other.id)).toEqual(untouched);
    expect(storedFiles(other.id)).toHaveLength(2);
  });

  it("yanlış, boş veya başkasının şifresiyle hiçbir şey silinmez", async () => {
    const other = await newUser();
    const log = watchLog();
    const before = rowCounts(owner.id);
    for (const password of ["yanlis-sifre", other.password, ""]) {
      const state = await deleteAccountAction(form({ password }));
      expect(state.fieldErrors?.password).toBeTruthy();
      expect(JSON.stringify(state)).not.toContain(password || "\0");
    }
    expect(rowCounts(owner.id)).toEqual(before);
    expect((await read())?.status).toBe("draft");
    expect(storedFiles(owner.id)).toHaveLength(2);
    expectPrivateLog(log);
  });

  it("oturumsuz istek girişe gider", async () => {
    jar.clear();
    await expect(
      deleteAccountAction(form({ password: owner.password })),
    ).rejects.toThrow("NEXT_REDIRECT");
    expect(rowCounts(owner.id).users).toBe(1);
  });

  it(
    "5 denemeden sonra doğru şifre de bekler",
    { timeout: 60_000 },
    async () => {
      await waitForFreshWindow();
      for (let attempt = 0; attempt < 5; attempt++) {
        const { fieldErrors } = await deleteAccountAction(
          form({ password: "yanlis-sifre" }),
        );
        expect(fieldErrors?.password).toContain("Şifre hatalı");
      }
      const { error } = await deleteAccountAction(
        form({ password: owner.password }),
      );
      expect(error?.title).toBe("Çok fazla deneme yapıldı");
      expect(rowCounts(owner.id).users).toBe(1);
    },
  );

  it.each([
    ["dosyalar listelenemezse", listing],
    ["dosyalar silinemezse", removing],
    [
      "hesap silinemezse",
      ((method, url) =>
        method === "DELETE" && url.includes("/auth/v1/admin/users")) as Rule,
    ],
  ])("%s hesap durur, yeniden denenince silinir (T-14)", async (_, rule) => {
    const log = watchLog();
    const broken = breakRequests(rule);
    const state = await deleteAccountAction(form({ password: owner.password }));
    broken.mockRestore();
    expect(state.error).toEqual(deletionErrorMessages.account);
    expect(rowCounts(owner.id)).toMatchObject({ users: 1, analyses: 1 });
    expectPrivateLog(log);
    expect((await deleteAccount(owner, owner.password)).error).toBeNull();
    expect(rowCounts(owner.id).users).toBe(0);
    expect(storedFiles(owner.id)).toEqual([]);
  });
});
