import { randomUUID } from "node:crypto";

import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  AuthUnavailableError,
  setNewPassword,
  signIn,
  signUp,
} from "@/lib/server/auth-service";
import { getProfile, updateProfile } from "@/lib/server/profile-service";
import { limitEmail, limitLogin } from "@/lib/server/rate-limit";
import { readSession } from "@/lib/server/session";
import { createUserClient } from "@/lib/supabase/server";

import { admin, createTestUser, sql, type TestUser } from "./helpers";

const request = vi.hoisted(() => ({
  jar: new Map<string, string>(),
  ip: "10.0.0.1",
}));

// Next.js'in istek çerezleri ve başlıkları yerine bellekte duran küçük bir kutu.
vi.mock("next/headers", () => ({
  cookies: async () => ({
    getAll: () => Array.from(request.jar, ([name, value]) => ({ name, value })),
    set: (name: string, value: string) =>
      value ? request.jar.set(name, value) : request.jar.delete(name),
  }),
  headers: async () => new Headers({ "x-forwarded-for": request.ip }),
}));

let userA: TestUser;
let userB: TestUser;

beforeAll(async () => {
  [userA, userB] = await Promise.all([createTestUser(), createTestUser()]);
});

afterAll(async () => {
  for (const user of [userA, userB]) {
    if (user) await admin.auth.admin.deleteUser(user.id);
  }
});

beforeEach(() => {
  request.jar.clear();
  request.ip = `10.1.${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}`;
});

describe("giriş", () => {
  it("yanlış şifre ile kayıtsız e-posta aynı yanıtı alır", async () => {
    expect(await signIn({ email: userA.email, password: "yanlis" })).toBe(
      "invalid",
    );
    expect(
      await signIn({
        email: `${randomUUID()}@example.com`,
        password: "yanlis",
      }),
    ).toBe("invalid");
    expect(request.jar.size).toBe(0);
  });

  it("doğrulanmamış hesap yalnızca doğru şifreyle söylenir", async () => {
    const credentials = {
      email: `${randomUUID()}@example.com`,
      password: "Deneme-Sifre-1",
    };
    const { data } = await admin.auth.admin.createUser(credentials);
    expect(await signIn({ ...credentials, password: "yanlis" })).toBe(
      "invalid",
    );
    expect(await signIn(credentials)).toBe("unconfirmed");
    expect(request.jar.size).toBe(0);
    if (data.user) await admin.auth.admin.deleteUser(data.user.id);
  });

  it("Supabase'e ulaşılamazsa şifre hatası gibi gösterilmez", async () => {
    const url = process.env.SUPABASE_URL;
    process.env.SUPABASE_URL = "http://127.0.0.1:9";
    try {
      await expect(signIn(userA)).rejects.toBeInstanceOf(AuthUnavailableError);
    } finally {
      process.env.SUPABASE_URL = url;
    }
  });
});

it("kayıtlı e-postayla yeniden kayıt, yeni kayıtla aynı yanıtı alır", async () => {
  const email = `${randomUUID()}@example.com`;
  const password = "Deneme-Sifre-1";
  expect(await signUp({ email: userA.email, password })).toBe("sent");
  expect(await signUp({ email, password })).toBe("sent");
  const [row] = sql(`select id from auth.users where email = '${email}'`);
  await admin.auth.admin.deleteUser(String(row.id));
});

it("şifre kuralını Supabase de uygular", async () => {
  expect(
    await signUp({ email: `${randomUUID()}@example.com`, password: "1234567" }),
  ).toBe("weak_password");
});

describe("oturum", () => {
  it("her istekte ağ çağrısı yapmadan doğrulanır", async () => {
    await signIn(userA);
    await readSession(await createUserClient()); // açık anahtar bir kez alınır
    const network = vi.spyOn(globalThis, "fetch");
    const session = await readSession(await createUserClient());
    expect(session).toEqual({
      status: "active",
      user: { id: userA.id, email: userA.email, emailLinkAgeSeconds: null },
    });
    expect(network).not.toHaveBeenCalled();
    network.mockRestore();
  });

  it("içeriği değiştirilmiş belge reddedilir", async () => {
    await signIn(userA);
    const [[name]] = request.jar;
    const baseName = name.replace(/\.\d+$/, "");
    const encoded = Array.from(request.jar.values())
      .join("")
      .replace("base64-", "");
    const session = JSON.parse(Buffer.from(encoded, "base64url").toString());
    const [header, payload, signature] = session.access_token.split(".");
    const claims = JSON.parse(Buffer.from(payload, "base64url").toString());
    claims.sub = userB.id;
    session.access_token = [
      header,
      Buffer.from(JSON.stringify(claims)).toString("base64url"),
      signature,
    ].join(".");
    request.jar.clear();
    request.jar.set(
      baseName,
      `base64-${Buffer.from(JSON.stringify(session)).toString("base64url")}`,
    );
    expect(await readSession(await createUserClient())).toEqual({
      status: "none",
    });
  });

  it("çerez yoksa oturum yoktur", async () => {
    expect(await readSession(await createUserClient())).toEqual({
      status: "none",
    });
  });
});

it("şifreyle açılan oturum, bağlantı olmadan şifre değiştiremez", async () => {
  await signIn(userB);
  expect(await setNewPassword("Yepyeni-Sifre-9")).toBe("expired");
  request.jar.clear();
  expect(await signIn(userB)).toBe("ok");
});

describe("profil", () => {
  it("başkasının profilini okuyamaz ve değiştiremez", async () => {
    await signIn(userA);
    expect(await getProfile(userB.id)).toEqual({
      data: null,
      error: "not_found",
    });
    expect(await updateProfile(userB.id, { displayName: "Ele geçti" })).toEqual(
      { data: null, error: "not_found" },
    );
    const { data } = await admin
      .from("profiles")
      .select("display_name")
      .eq("id", userB.id)
      .single();
    expect(data).toEqual({ display_name: null });
  });

  it("oturumsuz istek profil okuyamaz", async () => {
    expect((await getProfile(userA.id)).data).toBeNull();
  });
});

describe("istek sınırı", () => {
  it("6. giriş denemesini durdurur; başka ağdaki kullanıcıyı kilitlemez", async () => {
    const email = `${randomUUID()}@example.com`;
    for (let attempt = 0; attempt < 5; attempt++) {
      expect(await limitLogin(email)).toEqual({ allowed: true });
    }
    const blocked = await limitLogin(email);
    expect(blocked.allowed).toBe(false);
    if (!blocked.allowed) {
      expect(blocked.retryMinutes).toBeGreaterThan(0);
      expect(blocked.retryMinutes).toBeLessThanOrEqual(15);
    }
    request.ip = "10.2.0.1";
    expect(await limitLogin(email)).toEqual({ allowed: true });
  });

  it("bir adrese giden e-postayı ağ değişse de sınırlar", async () => {
    const email = `${randomUUID()}@example.com`;
    for (let attempt = 0; attempt < 5; attempt++) {
      request.ip = `10.3.0.${attempt}`;
      expect(await limitEmail(email)).toEqual({ allowed: true });
    }
    request.ip = "10.3.0.99";
    expect((await limitEmail(email)).allowed).toBe(false);
  });

  it("e-posta ve IP adresi veritabanına açık yazılmaz", async () => {
    await limitLogin(`${randomUUID()}@example.com`);
    const rows = sql(
      "select count(*)::int as plain from private.rate_limits where action like 'login%' and subject !~ '^[0-9a-f]{64}$'",
    );
    expect(rows).toEqual([{ plain: 0 }]);
  });
});
