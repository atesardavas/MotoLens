import { describe, expect, it } from "vitest";

import {
  buildContentSecurityPolicy,
  buildSecurityHeaders,
} from "@/lib/security-headers";

function headerValue(key: string) {
  return buildSecurityHeaders().find((header) => header.key === key)?.value;
}

describe("güvenlik başlıkları", () => {
  it("zorunlu başlıkların tamamını üretir", () => {
    expect(headerValue("Strict-Transport-Security")).toContain("max-age=");
    expect(headerValue("X-Content-Type-Options")).toBe("nosniff");
    expect(headerValue("Referrer-Policy")).toBe(
      "strict-origin-when-cross-origin",
    );
    expect(headerValue("Permissions-Policy")).toBe(
      "camera=(self), microphone=(), geolocation=()",
    );
  });

  it("varsayılan kaynağı uygulamanın kendisiyle sınırlar ve gömülmeyi engeller", () => {
    const csp = buildContentSecurityPolicy({
      isDevelopment: false,
      nonce: "abc",
    });

    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
  });

  it("satır içi script'e yalnızca nonce ile izin verir", () => {
    const csp = buildContentSecurityPolicy({
      isDevelopment: false,
      nonce: "abc",
    });
    const scriptSources = /script-src ([^;]+)/.exec(csp)?.[1];

    expect(scriptSources).toBe("'self' 'nonce-abc' 'strict-dynamic'");
  });

  it("üretimde eval'e ve joker kaynağa izin vermez", () => {
    const csp = buildContentSecurityPolicy({
      isDevelopment: false,
      nonce: "abc",
    });

    expect(csp).not.toContain("unsafe-eval");
    expect(csp).not.toMatch(/\*|https?:/);
  });

  it("eval iznini yalnızca geliştirme modunda açar", () => {
    expect(
      buildContentSecurityPolicy({ isDevelopment: true, nonce: "abc" }),
    ).toContain("'unsafe-eval'");
  });
});
