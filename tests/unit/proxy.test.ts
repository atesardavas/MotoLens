import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { requireEmailLinkUser, requireUser } from "@/lib/server/session";
import { config, proxy } from "@/proxy";

vi.mock("next/headers", () => ({
  cookies: async () => ({ getAll: () => [], set: () => undefined }),
}));

// Oturum çerezi yokken Supabase'e gidilmez; ortam değişkeni de gerekmez.
function visit(path: string, method = "GET") {
  return proxy(new NextRequest(`http://localhost${path}`, { method }));
}

describe("proxy, oturumsuz istek", () => {
  it("kişisel sayfayı girişe yönlendirir ve adresi hatırlar", async () => {
    const response = await visit("/analizler/1?sayfa=2");
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(
      "http://localhost/giris?next=%2Fanalizler%2F1%3Fsayfa%3D2",
    );
  });

  it("herkese açık sayfayı geçirir ve her yanıtta yeni nonce üretir", async () => {
    const policies = await Promise.all(
      ["/", "/giris"].map(async (path) => {
        const response = await visit(path);
        expect(response.headers.get("location")).toBeNull();
        return response.headers.get("content-security-policy") ?? "";
      }),
    );
    const nonces = policies.map((csp) => /'nonce-([^']+)'/.exec(csp)?.[1]);
    expect(nonces[0]).toBeTruthy();
    expect(nonces[0]).not.toBe(nonces[1]);
  });

  it("form gönderimini yönlendirmez; kontrolü server action yapar", async () => {
    const response = await visit("/profil", "POST");
    expect(response.headers.get("location")).toBeNull();
  });
});

describe("proxy'nin çalıştığı adresler", () => {
  const matches = (path: string) =>
    new RegExp(`^${config.matcher}$`).test(path);

  it("kişisel sayfa ve API'de çalışır, simge ve manifestte çalışmaz", () => {
    for (const path of [
      "/",
      "/panel",
      "/analizler/1",
      "/api/analyses/1/status",
    ])
      expect(matches(path), path).toBe(true);
    for (const path of ["/icons/icon-192.png", "/manifest.webmanifest"])
      expect(matches(path), path).toBe(false);
  });
});

describe("Supabase ayarı yokken", () => {
  beforeEach(() => {
    for (const name of ["URL", "PUBLISHABLE_KEY", "SECRET_KEY"]) {
      vi.stubEnv(`SUPABASE_${name}`, "");
    }
    vi.spyOn(console, "error").mockImplementation(() => undefined);
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  const visitWithCookie = (path: string) =>
    proxy(
      new NextRequest(`http://localhost${path}`, {
        headers: { cookie: "sb-deneme-auth-token=base64-bozuk" },
      }),
    );

  it("çerezli ziyaretçi herkese açık sayfayı görür", async () => {
    const response = await visitWithCookie("/");
    expect(response.status).toBe(200);
    expect(response.headers.get("location")).toBeNull();
  });

  it("kişisel sayfa kapalı kalır, nedeni girişte yazılır", async () => {
    const response = await visitWithCookie("/profil");
    expect(response.headers.get("location")).toBe(
      "http://localhost/giris?next=%2Fprofil&durum=ulasilamadi",
    );
  });

  it("sayfanın kendi kontrolü de kontrollü yönlendirir", async () => {
    await expect(requireUser("/profil")).rejects.toMatchObject({
      digest: expect.stringContaining(
        "/giris?next=%2Fprofil&durum=ulasilamadi",
      ),
    });
    await expect(requireEmailLinkUser()).rejects.toMatchObject({
      digest: expect.stringContaining("/sifremi-unuttum?durum=ulasilamadi"),
    });
  });
});
