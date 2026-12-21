import { describe, expect, it } from "vitest";

import {
  buildContentSecurityPolicy,
  buildSecurityHeaders,
} from "@/lib/security-headers";

function headerValue(key: string) {
  return buildSecurityHeaders({ isDevelopment: false }).find(
    (header) => header.key === key,
  )?.value;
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
    const csp = buildContentSecurityPolicy({ isDevelopment: false });

    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
  });

  it("üretimde eval'e ve joker kaynağa izin vermez", () => {
    const csp = buildContentSecurityPolicy({ isDevelopment: false });

    expect(csp).not.toContain("unsafe-eval");
    expect(csp).not.toMatch(/\*|https?:/);
  });

  it("eval iznini yalnızca geliştirme modunda açar", () => {
    expect(buildContentSecurityPolicy({ isDevelopment: true })).toContain(
      "'unsafe-eval'",
    );
  });
});
