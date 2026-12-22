import { describe, expect, it } from "vitest";

import { getFieldError } from "@/lib/field-error";
import { formatDate, formatKm, formatPrice } from "@/lib/format";
import { parseScreenState } from "@/mocks/screen-state";

const valid = {
  valueMissing: false,
  typeMismatch: false,
  tooShort: false,
  patternMismatch: false,
};

describe("Türkçe biçimler", () => {
  it("km ve fiyatı nokta ayracıyla yazar", () => {
    expect(formatKm(12500)).toBe("12.500 km");
    expect(formatPrice(185000)).toBe("185.000 ₺");
  });

  it("tarihi Türkiye saatine göre yazar", () => {
    // UTC'de 20 Aralık, Türkiye'de 21 Aralık
    expect(formatDate("2026-12-20T22:30:00Z")).toBe("21 Aralık 2026");
  });
});

describe("alan hatası", () => {
  it("duruma uygun mesajı seçer", () => {
    const messages = { valueMissing: "Boş", tooShort: "Kısa" };
    expect(getFieldError({ ...valid, valueMissing: true }, messages)).toBe(
      "Boş",
    );
    expect(getFieldError({ ...valid, tooShort: true }, messages)).toBe("Kısa");
  });

  it("mesaj tanımlı değilse Türkçe genel mesaja döner", () => {
    expect(getFieldError({ ...valid, typeMismatch: true }, {})).toBe(
      "Bu alanı kontrol edip yeniden yaz.",
    );
  });
});

describe("prototip durumu", () => {
  const allowed = ["dolu", "bos"] as const;

  it("izinli değeri okur", () => {
    expect(parseScreenState("bos", allowed)).toBe("bos");
  });

  it.each([undefined, "hata", "<script>", ["bos", "dolu"], "__proto__"])(
    "izinli olmayan değeri varsayılana çevirir: %s",
    (value) => {
      expect(parseScreenState(value, allowed)).toBe("dolu");
    },
  );
});
