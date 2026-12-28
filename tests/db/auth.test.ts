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
  confirmEmailLink,
  MIN_AUTH_RESPONSE_MS,
  setNewPassword,
  signIn,
  signUp,
} from "@/lib/server/auth-service";
import { getProfile, updateProfile } from "@/lib/server/profile-service";
import { limitEmail, limitLogin } from "@/lib/server/rate-limit";
import { readSession } from "@/lib/server/session";
import { createUserClient } from "@/lib/supabase/server";

import { waitForFreshWindow } from "../rate-limit-window";

import { admin, createTestUser, runSql, sql, type TestUser } from "./helpers";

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

  it("doğrulanmamış hesap, doğru şifreyle bile yanlış şifreden ayırt edilmez", async () => {
    const credentials = {
      email: `${randomUUID()}@example.com`,
      password: "Deneme-Sifre-1",
    };
    const { data } = await admin.auth.admin.createUser(credentials);
    expect(await signIn({ ...credentials, password: "yanlis" })).toBe(
      "invalid",
    );
    expect(await signIn(credentials)).toBe("invalid");
    expect(request.jar.size).toBe(0);
    if (data.user) await admin.auth.admin.deleteUser(data.user.id);
  });

  it("başarısız giriş hesabı süresiyle de ele vermez; doğru giriş bekletilmez", async () => {
    const unconfirmed = {
      email: `${randomUUID()}@example.com`,
      password: "Deneme-Sifre-1",
    };
    const { data } = await admin.auth.admin.createUser(unconfirmed);
    const measure = async (credentials: {
      email: string;
      password: string;
    }) => {
      const start = performance.now();
      const result = await signIn(credentials);
      return { result, ms: performance.now() - start };
    };
    for (const credentials of [
      { email: userA.email, password: "yanlis" },
      { email: `${randomUUID()}@example.com`, password: "yanlis" },
      unconfirmed,
    ]) {
      const { result, ms } = await measure(credentials);
      expect(result).toBe("invalid");
      expect(ms).toBeGreaterThanOrEqual(MIN_AUTH_RESPONSE_MS - 5);
      expect(ms).toBeLessThan(MIN_AUTH_RESPONSE_MS + 150);
    }
    const success = await measure(userA);
    expect(success.result).toBe("ok");
    expect(success.ms).toBeLessThan(MIN_AUTH_RESPONSE_MS - 200);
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

describe("e-posta bağlantısının süresi", () => {
  it.each([
    ["recovery", "recovery_sent_at"],
    ["email", "confirmation_sent_at"],
  ] as const)("%s: 1 saati geçen bağlantı reddedilir", async (type, column) => {
    // Aynı bağlantı bir kez taze, bir kez 61 dakikalık denenir.
    for (const [age, expected] of [
      [0, "ok"],
      [61, "invalid"],
    ] as const) {
      const email = `${randomUUID()}@example.com`;
      const password = "Deneme-Sifre-1";
      if (type === "recovery") {
        await admin.auth.admin.createUser({
          email,
          password,
          email_confirm: true,
        });
      }
      const { data } = await admin.auth.admin.generateLink(
        type === "recovery"
          ? { type, email }
          : { type: "signup", email, password },
      );
      const token_hash = data.properties?.hashed_token ?? "";
      const id = data.user?.id ?? "";
      expect(token_hash).not.toBe("");
      runSql(
        `update auth.users set ${column} = now() - interval '${age} minutes' where id = '${id}'`,
      );
      expect(await confirmEmailLink({ token_hash, type })).toBe(expected);
      expect(request.jar.size > 0).toBe(expected === "ok");
      request.jar.clear();
      await admin.auth.admin.deleteUser(id);
    }
  });
});

it("şifre kuralını Supabase de uygular", async () => {
  expect(
    await signUp({ email: `${randomUUID()}@example.com`, password: "1234567" }),
  ).toBe("weak_password");
});

describe("oturum", () => {
  it("her istekte ağ çağrısı yapmadan doğrulanır", async () => {
    await signIn(userA);
    await readSession(createUserClient); // açık anahtar bir kez alınır
    const network = vi.spyOn(globalThis, "fetch");
    const session = await readSession(createUserClient);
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
    expect(await readSession(createUserClient)).toEqual({
      status: "none",
    });
  });

  it("çerez yoksa oturum yoktur", async () => {
    expect(await readSession(createUserClient)).toEqual({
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
  beforeAll(() => waitForFreshWindow(), 45_000);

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

  it("tek ağdan yapılan 40 deneme, kurbanı başka ağda kilitlemez (K-17)", async () => {
    request.ip = "10.4.0.1";
    for (let attempt = 0; attempt < 40; attempt++) {
      await limitLogin(userB.email);
    }
    expect((await limitLogin(userB.email)).allowed).toBe(false);

    request.ip = "10.4.0.2";
    expect(await limitLogin(userB.email)).toEqual({ allowed: true });
    expect(await signIn(userB)).toBe("ok");
  });

  it("çok sayıda ağdan gelen deneme hesap başına 30'da durur", async () => {
    const email = `${randomUUID()}@example.com`;
    let allowed = 0;
    for (let network = 0; network < 8; network++) {
      request.ip = `10.5.0.${network}`;
      for (let attempt = 0; attempt < 5; attempt++) {
        if ((await limitLogin(email)).allowed) allowed++;
      }
    }
    expect(allowed).toBe(30);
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
