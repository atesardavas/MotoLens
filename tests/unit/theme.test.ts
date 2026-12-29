import { describe, expect, it } from "vitest";

import { getThemeColor, getThemeCookie, parseTheme } from "@/lib/theme";

describe("tema tercihi", () => {
  it("yalnızca bilinen iki değeri kabul eder", () => {
    expect(parseTheme("acik")).toBe("acik");
    expect(parseTheme("karanlik")).toBe("karanlik");
    for (const value of [
      undefined,
      "",
      "dark",
      "KARANLIK",
      "karanlik ",
      '"><script>alert(1)</script>',
      "__proto__",
    ]) {
      expect(parseTheme(value), String(value)).toBeUndefined();
    }
  });

  it("çerez bir yıl durur, HTTPS'te Secure olur", () => {
    expect(getThemeCookie("karanlik", true)).toBe(
      "tema=karanlik; Path=/; Max-Age=31536000; SameSite=Lax; Secure",
    );
    expect(getThemeCookie("acik", false)).not.toContain("Secure");
  });

  it("tarayıcı çubuğu seçime, seçim yoksa cihaza uyar", () => {
    expect(getThemeColor("karanlik", "#fff", "#000")).toBe("#000");
    expect(getThemeColor("acik", "#fff", "#000")).toBe("#fff");
    expect(getThemeColor(undefined, "#fff", "#000")).toHaveLength(2);
  });
});
