import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { isGuestPath, isProtectedPath, safeNextPath } from "@/lib/auth/routes";

describe("giriş sonrası yönlendirme (T-12)", () => {
  it("uygulama içi kişisel sayfayı sorgusuyla birlikte kabul eder", () => {
    expect(safeNextPath("/profil")).toBe("/profil");
    expect(safeNextPath("/analizler/123?sayfa=2")).toBe(
      "/analizler/123?sayfa=2",
    );
  });

  it.each([
    "https://kotu.example",
    "//kotu.example",
    "//kotu.example/panel",
    "/\\kotu.example/panel",
    "/\t/kotu.example/panel",
    "/\n/kotu.example/panel",
    "/.//kotu.example/panel",
    "/panel/..//kotu.example",
    "\\\\kotu.example",
    "javascript:alert(1)",
    "panel",
    "/panelim",
    "/giris",
    "/auth/confirm",
    "",
    undefined,
    null,
    ["/profil"],
  ])("başka adresi panele çevirir: %j", (value) => {
    expect(safeNextPath(value)).toBe("/panel");
  });
});

describe("sayfa listeleri", () => {
  it("benzer adları karıştırmaz", () => {
    expect(isProtectedPath("/panel")).toBe(true);
    expect(isProtectedPath("/analizler/1")).toBe(true);
    expect(isProtectedPath("/panelim")).toBe(false);
    expect(isProtectedPath("/")).toBe(false);
    expect(isGuestPath("/giris")).toBe(true);
    expect(isGuestPath("/sifre-yenile")).toBe(false);
  });

  // Yeni kişisel sayfa eklenip kontrolü unutulursa bu test kalır.
  const root = "src/app/(uygulama)";
  const pages = readdirSync(root, { recursive: true, encoding: "utf8" }).filter(
    (file) => file.endsWith("page.tsx"),
  );

  it.each(pages)(
    "%s: proxy listesinde ve requireUser ile korunuyor",
    (file) => {
      const path = `/${file
        .split("/")
        .slice(0, -1)
        .filter((part) => !part.startsWith("("))
        .join("/")}`;
      expect(isProtectedPath(path)).toBe(true);
      expect(readFileSync(join(root, file), "utf8")).toMatch(
        /await requireUser\(/,
      );
    },
  );
});
