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

import type { AdminUserRow } from "@/lib/admin";
import {
  getOverview,
  isAdmin,
  listUsers,
  requireAdmin,
  setAccountClosed,
  USERS_PER_PAGE,
} from "@/lib/server/admin-service";
import {
  confirmEmailLink,
  MIN_AUTH_RESPONSE_MS,
  signIn,
} from "@/lib/server/auth-service";

import {
  addAnalysis,
  addMotorcycle,
  admin,
  createTestUser,
  removeTestUser,
  runSql,
  type TestUser,
} from "./helpers";

const request = vi.hoisted(() => ({ jar: new Map<string, string>() }));

vi.mock("next/headers", () => ({
  cookies: async () => ({
    getAll: () => Array.from(request.jar, ([name, value]) => ({ name, value })),
    set: (name: string, value: string) =>
      value ? request.jar.set(name, value) : request.jar.delete(name),
  }),
  headers: async () => new Headers({ "x-forwarded-for": "10.2.0.1" }),
}));

const NOT_FOUND = "NEXT_HTTP_ERROR_FALLBACK;404";

/** docs/VERITABANI.md'deki yetki verme SQL'inin aynısı */
const grantAdmin = (email: string) =>
  runSql(
    `update auth.users set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role": "admin"}'::jsonb where email = '${email}'`,
  );
const revokeAdmin = (email: string) =>
  runSql(
    `update auth.users set raw_app_meta_data = raw_app_meta_data - 'role' where email = '${email}'`,
  );

let manager: TestUser;
let user: TestUser;

beforeAll(async () => {
  [manager, user] = await Promise.all([createTestUser(), createTestUser()]);
  grantAdmin(manager.email);
});

afterAll(async () => {
  for (const each of [manager, user]) if (each) await removeTestUser(each);
});

beforeEach(() => request.jar.clear());
afterEach(() => vi.restoreAllMocks());

describe("yönetici yetkisi", () => {
  it("oturumsuz ve normal kullanıcı 404 alır, yönetici geçer", async () => {
    await expect(requireAdmin()).rejects.toThrow(NOT_FOUND);
    await signIn(user);
    await expect(requireAdmin()).rejects.toThrow(NOT_FOUND);
    await signIn(manager);
    await expect(requireAdmin()).resolves.toEqual({ id: manager.id });
  });

  it("kullanıcı kendi yetkisini yükseltemez", async () => {
    const attempts = [
      { app_metadata: { role: "admin" } },
      { role: "admin" },
      { data: { role: "admin" } },
    ];
    for (const attempt of attempts) await user.client.auth.updateUser(attempt);
    const { data } = await user.client.auth.refreshSession();
    // Kullanıcının yazabildiği alan değişir ama yetki sayılmaz.
    expect(data.user?.user_metadata.role).toBe("admin");
    expect(data.user?.app_metadata.role).toBeUndefined();
    expect(await isAdmin(user.id)).toBe(false);
  });

  it("alınan yetki, açık oturumda da hemen geçersizdir", async () => {
    const former = await createTestUser();
    grantAdmin(former.email);
    // Oturum belgesi yetki varken yazılır ve değişmez.
    await signIn(former);
    await expect(requireAdmin()).resolves.toEqual({ id: former.id });
    revokeAdmin(former.email);
    await expect(requireAdmin()).rejects.toThrow(NOT_FOUND);
    await removeTestUser(former);
  });

  it("yetki okunamazsa veya hesap kapalıysa yetki yok sayılır", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await isAdmin(randomUUID())).toBe(false);
    const url = process.env.SUPABASE_URL;
    process.env.SUPABASE_URL = "http://127.0.0.1:9";
    try {
      expect(await isAdmin(manager.id)).toBe(false);
      expect(await getOverview()).toBeNull();
      expect(await listUsers(1)).toBeNull();
      expect(await setAccountClosed(user.id, true)).toEqual({
        error: "failed",
      });
    } finally {
      process.env.SUPABASE_URL = url;
    }

    const banned = await createTestUser();
    await admin.auth.admin.updateUserById(banned.id, {
      app_metadata: { role: "admin" },
      ban_duration: "1h",
    });
    expect(await isAdmin(banned.id)).toBe(false);
    await removeTestUser(banned);
  });
});

/** Diğer test dosyaları aynı anda hesap açıp siler; satır bulunana kadar aranır. */
async function findRow(id: string): Promise<AdminUserRow> {
  return vi.waitFor(
    async () => {
      for (let page = 1; ; page++) {
        const result = await listUsers(page);
        const row = result?.items.find((item) => item.id === id);
        if (row) return row;
        if (!result?.hasNext) throw new Error("Kullanıcı listede yok");
      }
    },
    { timeout: 10_000 },
  );
}

describe("panelin okuduğu bilgi", () => {
  it("listede yalnızca hesap bilgisi ve sayılar vardır", async () => {
    const { id: motorcycleId } = await addMotorcycle(user);
    await addAnalysis(user, motorcycleId);
    await addMotorcycle(user);
    const row = await findRow(user.id);
    expect(row).toEqual({
      id: user.id,
      email: user.email,
      createdAt: expect.any(String),
      lastSignInAt: expect.any(String),
      motorcycleCount: 2,
      analysisCount: 1,
      state: "open",
      isAdmin: false,
    });
    expect((await findRow(manager.id)).isAdmin).toBe(true);
  });

  it("içerik alanları sorguda yoktur; istek sayısı kullanıcı sayısına bağlı değildir", async () => {
    const extra = await Promise.all(
      Array.from({ length: USERS_PER_PAGE + 1 }, () =>
        admin.auth.admin.createUser({ email: `${randomUUID()}@example.com` }),
      ),
    );
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const list = await listUsers(1);
    expect(fetchSpy).toHaveBeenCalledTimes(2);
    expect(list?.items).toHaveLength(USERS_PER_PAGE);
    expect(list?.hasNext).toBe(true);

    fetchSpy.mockClear();
    const overview = await getOverview();
    expect(fetchSpy).toHaveBeenCalledTimes(7);
    expect(overview?.users).toBeGreaterThan(USERS_PER_PAGE);
    expect(overview?.analyses).toBe(
      overview?.analysesByStatus.reduce((sum, { count }) => sum + count, 0),
    );

    await listUsers(1);
    const urls = fetchSpy.mock.calls.map(([input]) =>
      decodeURIComponent(input instanceof Request ? input.url : String(input)),
    );
    const selected = urls.flatMap(
      (url) => new URL(url).searchParams.get("select") ?? [],
    );
    expect(new Set(selected)).toEqual(
      new Set(["id", "id,motorcycles(count),analyses(count)"]),
    );
    await Promise.all(
      extra.map(({ data }) =>
        data.user ? admin.auth.admin.deleteUser(data.user.id) : null,
      ),
    );
  });
});

describe("hesap kapatma ve açma", () => {
  it("kapalı hesapla giriş yanlış şifreyle aynı yanıtı ve süreyi alır; açılınca girilir, veri durur", async () => {
    const target = await createTestUser();
    const { id: analysisId } = await addAnalysis(target);
    expect(await setAccountClosed(target.id, true)).toEqual({ error: null });
    expect((await findRow(target.id)).state).toBe("closed");

    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    for (const password of [target.password, "yanlis"]) {
      const start = performance.now();
      expect(await signIn({ email: target.email, password })).toBe("invalid");
      const ms = performance.now() - start;
      expect(ms).toBeGreaterThanOrEqual(MIN_AUTH_RESPONSE_MS - 5);
      expect(ms).toBeLessThan(MIN_AUTH_RESPONSE_MS + 150);
    }
    expect(request.jar.size).toBe(0);
    // Açık oturum yenilenemez.
    const refreshed = await target.client.auth.refreshSession();
    expect(refreshed.data.session).toBeNull();
    expect(log).not.toHaveBeenCalled();

    expect(await setAccountClosed(target.id, false)).toEqual({ error: null });
    expect((await findRow(target.id)).state).toBe("open");
    expect(await signIn(target)).toBe("ok");
    const { data } = await admin
      .from("analyses")
      .select("id")
      .eq("owner_id", target.id);
    expect(data).toEqual([{ id: analysisId }]);
    await removeTestUser(target);
  });

  it("kapalı hesap, şifre sıfırlama bağlantısıyla da açılamaz", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const target = await createTestUser();
    const { data } = await admin.auth.admin.generateLink({
      type: "recovery",
      email: target.email,
    });
    await setAccountClosed(target.id, true);
    expect(
      await confirmEmailLink({
        token_hash: data.properties?.hashed_token ?? "",
        type: "recovery",
      }),
    ).toBe("invalid");
    expect(request.jar.size).toBe(0);
    await removeTestUser(target);
  });

  it("yönetici kendi hesabını ve başka yöneticinin hesabını değiştiremez", async () => {
    const other = await createTestUser();
    grantAdmin(other.email);
    for (const { id } of [manager, other]) {
      for (const closed of [true, false]) {
        expect(await setAccountClosed(id, closed)).toEqual({
          error: "is_admin",
        });
      }
      expect(await isAdmin(id)).toBe(true);
    }
    await removeTestUser(other);
  });

  it("olmayan ve bozuk kimlik bulunamaz", async () => {
    for (const id of [randomUUID(), "bozuk", "", "../users"]) {
      expect(await setAccountClosed(id, true)).toEqual({ error: "not_found" });
    }
  });
});
