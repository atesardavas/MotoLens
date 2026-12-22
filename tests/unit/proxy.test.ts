import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";

import { proxy } from "@/proxy";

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
