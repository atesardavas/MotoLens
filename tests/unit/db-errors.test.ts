import { describe, expect, it } from "vitest";

import { dbErrorMessages, getDbErrorKind } from "@/lib/db-errors";

describe("veritabanı hata mesajları", () => {
  it("bilinen kodları türe çevirir", () => {
    expect(getDbErrorKind("23514")).toBe("invalid_value");
    expect(getDbErrorKind("23505")).toBe("duplicate");
    expect(getDbErrorKind("23001")).toBe("in_use");
    expect(getDbErrorKind("PGRST303")).toBe("session_expired");
  });

  it("bilinmeyen veya boş kod genel mesaj verir", () => {
    for (const code of ["XX000", "constructor", "", null, undefined]) {
      expect(getDbErrorKind(code)).toBe("unknown");
    }
  });

  it("yetkisiz erişim, kaydın var olduğunu ele vermez", () => {
    expect(dbErrorMessages.forbidden).toEqual(dbErrorMessages.not_found);
  });
});
