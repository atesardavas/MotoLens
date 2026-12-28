import { randomUUID } from "node:crypto";

import sharp from "sharp";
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

import { DELETE } from "@/app/api/analyses/[id]/images/[imageId]/route";
import { POST } from "@/app/api/analyses/[id]/images/route";
import { UPLOAD_ID_HEADER, type AnalysisPhoto } from "@/lib/photo";
import { getAnalysis, openDraft } from "@/lib/server/analysis-service";
import { signIn } from "@/lib/server/auth-service";
import { savePhoto } from "@/lib/server/photo-service";

import { waitForFreshWindow } from "../rate-limit-window";

import {
  addAnalysis,
  addMotorcycle,
  admin,
  BUCKET,
  createTestUser,
  imageRow,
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

const jpeg = await sharp({
  create: { width: 900, height: 600, channels: 3, background: "#336677" },
})
  .jpeg()
  .toBuffer();

let owner: TestUser;
let stranger: TestUser;
let motorcycleId: string;
let analysisId: string;

async function actAs(user: TestUser) {
  jar.clear();
  expect(await signIn(user)).toBe("ok");
}

function upload(
  id = analysisId,
  {
    body = jpeg,
    type = "image/jpeg",
    uploadId,
  }: { body?: Buffer; type?: string; uploadId?: string } = {},
) {
  const headers = new Headers({ "content-type": type });
  if (uploadId) headers.set(UPLOAD_ID_HEADER, uploadId);
  return POST(
    new Request("http://localhost", {
      method: "POST",
      body: new Uint8Array(body),
      headers,
    }),
    { params: Promise.resolve({ id }) },
  );
}

const remove = (imageId: string, id = analysisId) =>
  DELETE(new Request("http://localhost", { method: "DELETE" }), {
    params: Promise.resolve({ id, imageId }),
  });

const errorOf = async (response: Response) => [
  response.status,
  ((await response.json()) as { error: string }).error,
];

async function uploadOk(): Promise<AnalysisPhoto> {
  const response = await upload();
  expect(response.status).toBe(201);
  return (await response.json()) as AnalysisPhoto;
}

const rows = async (id = analysisId) =>
  (
    await admin
      .from("analysis_images")
      .select("id, storage_path, preview_path, sort_order, size_bytes")
      .eq("analysis_id", id)
      .order("sort_order")
      .throwOnError()
  ).data;

const files = async (id = analysisId) =>
  (await admin.storage.from(BUCKET).list(`${owner.id}/${id}`)).data ?? [];

/** Storage'ın verilen isteklerini hataya çevirir; diğer istekler gerçektir. */
function breakRequests(matches: (method: string, url: string) => boolean) {
  const real = globalThis.fetch;
  return vi.spyOn(globalThis, "fetch").mockImplementation((input, init) => {
    const url = input instanceof Request ? input.url : String(input);
    const method = init?.method ?? "GET";
    return matches(method, url)
      ? Promise.resolve(Response.json({ message: "test" }, { status: 500 }))
      : real(input, init);
  });
}

beforeAll(async () => {
  [owner, stranger] = await Promise.all([createTestUser(), createTestUser()]);
});

afterAll(async () => {
  for (const user of [owner, stranger]) {
    if (!user) continue;
    const { data: analyses } = await admin
      .from("analyses")
      .select("id")
      .eq("owner_id", user.id);
    for (const { id } of analyses ?? []) {
      const paths = (await files(id)).map(
        ({ name }) => `${user.id}/${id}/${name}`,
      );
      if (paths.length > 0) await admin.storage.from(BUCKET).remove(paths);
    }
    await admin.auth.admin.deleteUser(user.id);
  }
});

beforeEach(async () => {
  await actAs(owner);
  motorcycleId = (await addMotorcycle(owner)).id;
  analysisId = (await addAnalysis(owner, motorcycleId)).id;
});
afterEach(() => vi.restoreAllMocks());

describe("taslak", () => {
  it("aynı motosiklette yarım kalan taslak yeniden açılır (K-27)", async () => {
    const bike = (await addMotorcycle(owner)).id;
    const first = await openDraft(owner.id, bike);
    expect(first.error).toBeNull();
    expect(await openDraft(owner.id, bike)).toEqual(first);
  });

  it("aynı anda gelen istekler tek taslak açar (K-27)", async () => {
    const bike = (await addMotorcycle(owner)).id;
    // Beşi de "taslak yok" yanıtını alana kadar hiçbiri kayıt eklemez.
    const real = globalThis.fetch;
    let waiting = 0;
    let release = () => {};
    const allRead = new Promise<void>((resolve) => (release = resolve));
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      const response = await real(input, init);
      if (String(input).includes("status=eq.draft")) {
        if (++waiting === 5) release();
        await allRead;
      }
      return response;
    });
    const drafts = await Promise.all(
      Array.from({ length: 5 }, () => openDraft(owner.id, bike)),
    );
    expect(drafts.map(({ error }) => error)).toEqual(Array(5).fill(null));
    expect(new Set(drafts.map(({ data }) => data?.id)).size).toBe(1);
    const { count } = await admin
      .from("analyses")
      .select("id", { count: "exact", head: true })
      .eq("motorcycle_id", bike)
      .throwOnError();
    expect(count).toBe(1);
  });

  it("başlatılmış analiz yeni taslağa engel olmaz", async () => {
    const bike = (await addMotorcycle(owner)).id;
    const first = await openDraft(owner.id, bike);
    await admin
      .from("analyses")
      .update({ status: "pending" })
      .eq("id", first.data?.id ?? "")
      .throwOnError();
    const second = await openDraft(owner.id, bike);
    expect(second.error).toBeNull();
    expect(second.data?.id).not.toBe(first.data?.id);
  });

  it("başkasının motosikletiyle taslak açılmaz, taslağı okunmaz (T-01)", async () => {
    await actAs(stranger);
    expect((await openDraft(stranger.id, motorcycleId)).error).toBe(
      "not_found",
    );
    expect((await getAnalysis(stranger.id, analysisId)).error).toBe(
      "not_found",
    );
    // Serviste yanlış kimlik verilse bile RLS korur.
    expect((await getAnalysis(owner.id, analysisId)).error).toBe("not_found");
  });
});

describe("yükleme", () => {
  it("iki WebP dosyası ve kaydı oluşur; bağlantı kısa ömürlü ve özeldir", async () => {
    const photo = await uploadOk();
    const [row] = await rows();
    expect(row).toMatchObject({ id: photo.id, sort_order: 0 });
    expect(await files()).toHaveLength(2);
    for (const path of [row.storage_path, row.preview_path]) {
      expect(path).toMatch(
        new RegExp(`^${owner.id}/${analysisId}/[0-9a-f-]{36}\\.webp$`),
      );
      const { data } = admin.storage.from(BUCKET).getPublicUrl(path);
      expect((await fetch(data.publicUrl)).ok).toBe(false);
    }

    const url = new URL(photo.previewUrl ?? "");
    const token = url.searchParams.get("token") ?? "";
    const { iat, exp } = JSON.parse(
      Buffer.from(token.split(".")[1], "base64url").toString(),
    ) as { iat: number; exp: number };
    expect(exp - iat).toBeLessThanOrEqual(600);
    const response = await fetch(url);
    expect(response.headers.get("content-type")).toBe("image/webp");
    // Önbellekte bağlantının ömründen uzun kalmaz (T-15).
    expect(response.headers.get("cache-control") ?? "").not.toMatch(
      /max-age=[1-9]|public/,
    );
    const expires = Date.parse(response.headers.get("expires") ?? "");
    expect(expires - Date.now()).toBeLessThanOrEqual(600_000);

    const { data } = await getAnalysis(owner.id, analysisId);
    expect(data?.photos).toMatchObject([{ id: photo.id, sortOrder: 0 }]);
    expect(data?.photos[0].previewUrl).toContain("token=");
  });

  it("yanıt özeldir ve saklanmaz", async () => {
    expect((await upload()).headers.get("cache-control")).toBe(
      "private, no-store",
    );
  });

  it("oturumsuz istek 401, başkasının analizi 404 alır; dosya oluşmaz", async () => {
    jar.clear();
    expect(await errorOf(await upload())).toEqual([401, "signed_out"]);
    await actAs(stranger);
    expect(await errorOf(await upload())).toEqual([404, "not_found"]);
    expect(await errorOf(await upload("bozuk"))).toEqual([404, "not_found"]);
    expect(await errorOf(await upload(randomUUID()))).toEqual([
      404,
      "not_found",
    ]);
    expect(await files()).toEqual([]);
  });

  it("sahte tür, bozuk ve 4 MB'tan büyük dosya reddedilir", async () => {
    const cases = [
      [{ body: Buffer.from("<svg/>") }, 415, "unsupported_type"],
      [{ type: "text/html" }, 415, "unsupported_type"],
      [{ body: jpeg.subarray(0, 700) }, 422, "unreadable"],
      [{ body: Buffer.alloc(4 * 1024 * 1024 + 1) }, 413, "too_large"],
    ] as const;
    for (const [options, status, error] of cases) {
      expect(await errorOf(await upload(analysisId, options))).toEqual([
        status,
        error,
      ]);
    }
    expect(await files()).toEqual([]);
    expect(await rows()).toEqual([]);
  });

  it("aynı anda 8 istekten 6'sı kaydedilir, fazlası iz bırakmaz", async () => {
    const statuses = await Promise.all(
      Array.from({ length: 8 }, async () => (await upload()).status),
    );
    expect(statuses.filter((status) => status === 201)).toHaveLength(6);
    expect(statuses.filter((status) => status === 409)).toHaveLength(2);
    expect((await rows()).map(({ sort_order }) => sort_order)).toEqual([
      0, 1, 2, 3, 4, 5,
    ]);
    expect(await files()).toHaveLength(12);
    expect(await errorOf(await upload())).toEqual([409, "too_many"]);
  });

  it("aynı yükleme kimliği yeniden gelirse ikinci fotoğraf oluşmaz", async () => {
    const uploadId = randomUUID();
    for (let attempt = 0; attempt < 2; attempt++) {
      const response = await upload(analysisId, { uploadId });
      expect(response.status).toBe(201);
      expect(await response.json()).toMatchObject({ id: uploadId });
    }
    expect(await rows()).toHaveLength(1);
    expect(await files()).toHaveLength(2);
  });

  it("aynı kimlik aynı anda iki kez gelirse ikisi de aynı fotoğrafı alır", async () => {
    const uploadId = randomUUID();
    const responses = await Promise.all([
      upload(analysisId, { uploadId }),
      upload(analysisId, { uploadId }),
    ]);
    expect(responses.map(({ status }) => status)).toEqual([201, 201]);
    for (const response of responses) {
      const saved = (await response.json()) as AnalysisPhoto;
      expect(saved).toMatchObject({ id: uploadId, sortOrder: 0 });
      expect((await fetch(saved.previewUrl ?? "")).ok).toBe(true);
    }
    expect(await rows()).toHaveLength(1);
    // Yalnızca kaydın iki dosyası kaldı; ikinci isteğin dosyaları silindi.
    const [{ storage_path, preview_path }] = await rows();
    expect(
      (await files()).map(({ name }) => `${owner.id}/${analysisId}/${name}`),
    ).toEqual([storage_path, preview_path].sort());
  });

  it("son boş yere aynı kimlik iki kez gelirse sınır hatası verilmez", async () => {
    const photo = { full: jpeg, preview: jpeg };
    for (let index = 0; index < 5; index++) {
      expect((await savePhoto(owner.id, analysisId, photo)).error).toBeNull();
    }
    const id = randomUUID();
    const save = () => savePhoto(owner.id, analysisId, photo, { id });
    for (const { data, error } of await Promise.all([save(), save()])) {
      expect(error).toBeNull();
      expect(data).toMatchObject({ id, sortOrder: 5 });
    }
    // İkinci istek, birincisi bittikten sonra da kontrol edilebilir.
    expect((await save()).data).toMatchObject({ id, sortOrder: 5 });
    expect(await rows()).toHaveLength(6);
    expect(await files()).toHaveLength(12);
  });

  it("başka analizin veya kullanıcının fotoğraf kimliği o fotoğrafı vermez (T-01)", async () => {
    const { id } = await uploadOk();
    const other = (await addAnalysis(owner, (await addMotorcycle(owner)).id))
      .id;
    expect(await errorOf(await upload(other, { uploadId: id }))).toEqual([
      500,
      "server",
    ]);
    expect(await rows(other)).toEqual([]);
    expect(await files(other)).toEqual([]);

    const foreign = (await addAnalysis(stranger)).id;
    await actAs(stranger);
    expect(await errorOf(await upload(foreign, { uploadId: id }))).toEqual([
      500,
      "server",
    ]);
    expect(await rows(foreign)).toEqual([]);
    const { data } = await admin.storage
      .from(BUCKET)
      .list(`${stranger.id}/${foreign}`);
    expect(data).toEqual([]);
    expect(await rows()).toHaveLength(1);
  });

  it("taslak olmayan analizde yükleme ve silme reddedilir (T-5)", async () => {
    const photo = await uploadOk();
    await admin
      .from("analyses")
      .update({ status: "pending" })
      .eq("id", analysisId)
      .throwOnError();
    expect(await errorOf(await upload())).toEqual([409, "not_draft"]);
    expect(await errorOf(await remove(photo.id))).toEqual([409, "not_draft"]);
    // Servis atlansa da veritabanı reddeder.
    const table = () => admin.from("analysis_images");
    const inserted = await table().insert(imageRow(owner.id, analysisId, 3));
    expect(inserted.error?.code).toBe("55000");
    const deleted = await table().delete().eq("id", photo.id);
    expect(deleted.error?.code).toBe("55000");
    expect(await rows()).toHaveLength(1);
    expect(await files()).toHaveLength(2);
    // Analizin kendisi silinirken fotoğraf kaydı da silinebilir (K-04, K-13).
    await admin.from("analyses").delete().eq("id", analysisId).throwOnError();
    expect(await rows()).toEqual([]);
    await admin.storage
      .from(BUCKET)
      .remove(
        (await files()).map(({ name }) => `${owner.id}/${analysisId}/${name}`),
      );
  });

  it("dosyalardan biri veya kayıt yazılamazsa sahipsiz dosya kalmaz", async () => {
    let uploads = 0;
    breakRequests(
      (method, url) =>
        method === "POST" &&
        url.includes(`/object/${BUCKET}/`) &&
        ++uploads === 2,
    );
    expect(await errorOf(await upload())).toEqual([500, "server"]);
    expect(uploads).toBe(2);
    expect(await files()).toEqual([]);

    vi.restoreAllMocks();
    breakRequests(
      (method, url) => method === "POST" && url.includes("/analysis_images"),
    );
    expect(await errorOf(await upload())).toEqual([500, "server"]);
    expect(await files()).toEqual([]);
    expect(await rows()).toEqual([]);
  });

  it("iptal edilen yükleme kaydedilmez", async () => {
    const photo = { full: jpeg, preview: jpeg };
    const signal = AbortSignal.abort();
    const { error } = await savePhoto(owner.id, analysisId, photo, { signal });
    expect(error).not.toBeNull();
    expect(await rows()).toEqual([]);
    expect(await files()).toEqual([]);
  });

  it(
    "saatte 30 dosyadan sonrası 429 alır ve süre yazar",
    { timeout: 60_000 },
    async () => {
      await waitForFreshWindow();
      const user = await createTestUser();
      const bike = await addMotorcycle(user);
      const { id } = await addAnalysis(user, bike.id);
      await actAs(user);
      const body = Buffer.from("gecersiz");
      const attempts = await Promise.all(
        Array.from({ length: 30 }, () => upload(id, { body })),
      );
      expect(attempts.every(({ status }) => status === 415)).toBe(true);
      const blocked = await upload(id, { body });
      expect(blocked.status).toBe(429);
      const { retryMinutes } = (await blocked.json()) as {
        retryMinutes: number;
      };
      expect(retryMinutes).toBeGreaterThan(0);
      expect(retryMinutes).toBeLessThanOrEqual(60);
      await admin.auth.admin.deleteUser(user.id);
    },
  );
});

describe("silme", () => {
  it("kayıt ve iki dosya birlikte silinir; yeri yeniden kullanılır", async () => {
    const first = await uploadOk();
    const second = await uploadOk();
    expect((await remove(first.id)).status).toBe(200);
    expect((await rows()).map(({ id }) => id)).toEqual([second.id]);
    expect(await files()).toHaveLength(2);
    expect((await fetch(first.previewUrl ?? "")).ok).toBe(false);
    expect((await uploadOk()).sortOrder).toBe(0);
  });

  it("oturumsuz, başkası ve başka analiz üzerinden silinemez", async () => {
    const photo = await uploadOk();
    const other = (await addAnalysis(owner)).id;
    expect(await errorOf(await remove(photo.id, other))).toEqual([
      404,
      "not_found",
    ]);
    await actAs(stranger);
    expect(await errorOf(await remove(photo.id))).toEqual([404, "not_found"]);
    jar.clear();
    expect(await errorOf(await remove(photo.id))).toEqual([401, "signed_out"]);
    expect(await rows()).toHaveLength(1);
    expect(await files()).toHaveLength(2);
  });

  it("dosyalar silinemezse kayıt kalır ve yeniden denenince silinir (T-14)", async () => {
    const photo = await uploadOk();
    breakRequests(
      (method, url) => method === "DELETE" && url.includes("/storage/"),
    );
    expect(await errorOf(await remove(photo.id))).toEqual([500, "server"]);
    expect(await rows()).toHaveLength(1);

    vi.restoreAllMocks();
    // Dosyalar gitti ama kayıt silinemedi: tekrar deneme yine tamamlar.
    breakRequests(
      (method, url) => method === "DELETE" && url.includes("/analysis_images"),
    );
    expect(await errorOf(await remove(photo.id))).toEqual([500, "server"]);
    vi.restoreAllMocks();
    expect((await remove(photo.id)).status).toBe(200);
    expect(await rows()).toEqual([]);
    expect(await files()).toEqual([]);
  });
});
