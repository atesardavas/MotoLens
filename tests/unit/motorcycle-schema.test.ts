import { describe, expect, it } from "vitest";

import { parseForm } from "@/lib/form-state";
import { formatPrice } from "@/lib/format";
import {
  getMaxModelYear,
  motorcycleMessages,
  motorcycleSchema,
} from "@/lib/motorcycle-schema";
import { parsePageNumber } from "@/lib/page-number";

const valid = {
  vehicleType: "motorcycle",
  make: "Örnek Marka",
  model: "N250",
  modelYear: "2019",
  engineType: "petrol",
  mileageKm: "24.500",
  askingPrice: "185.000",
  currency: "TRY",
  listingUrl: "https://ilan.example.com/motor?id=1",
  notes: "Zincir\r\nsesi",
};

function parse(change: Partial<Record<keyof typeof valid, string>> = {}) {
  const data = new FormData();
  for (const [name, value] of Object.entries({ ...valid, ...change })) {
    data.set(name, value);
  }
  return parseForm(motorcycleSchema, data);
}

function errorsOf(change: Parameters<typeof parse>[0]) {
  const result = parse(change);
  return result.success ? {} : result.state.fieldErrors;
}

describe("motosiklet formu", () => {
  it("geçerli formu veritabanına uygun değerlere çevirir", () => {
    expect(parse()).toEqual({
      success: true,
      data: {
        ...valid,
        modelYear: 2019,
        mileageKm: 24500,
        askingPrice: 185000,
        notes: "Zincir\nsesi",
      },
    });
  });

  it("isteğe bağlı alanlar boşsa null olur", () => {
    const result = parse({
      mileageKm: " ",
      askingPrice: "",
      listingUrl: "",
      notes: " \r\n ",
    });
    expect(result).toMatchObject({
      success: true,
      data: {
        mileageKm: null,
        askingPrice: null,
        listingUrl: null,
        notes: null,
      },
    });
  });

  it("boş formda her zorunlu alan için Türkçe mesaj verir", () => {
    const result = parseForm(motorcycleSchema, new FormData());
    expect(result.success ? {} : result.state.fieldErrors).toEqual({
      vehicleType: motorcycleMessages.vehicleType,
      make: motorcycleMessages.make,
      model: motorcycleMessages.model,
      modelYear: motorcycleMessages.modelYear,
      engineType: "Listeden bir motor tipi seç.",
      currency: "Listeden bir para birimi seç.",
    });
  });

  it("formda olmayan alanı (sahip, kimlik) sonuca almaz", () => {
    const data = new FormData();
    for (const [name, value] of Object.entries(valid)) data.set(name, value);
    data.set("owner_id", "baskasi");
    data.set("ownerId", "baskasi");
    data.set("id", "baskasi");
    const result = parseForm(motorcycleSchema, data);
    expect(result.success && Object.keys(result.data).sort()).toEqual(
      Object.keys(valid).sort(),
    );
  });

  it("gelecek yılı kabul eder, sonrasını reddeder", () => {
    const next = getMaxModelYear();
    expect(next).toBe(new Date().getFullYear() + 1);
    expect(parse({ modelYear: String(next) }).success).toBe(true);
    expect(errorsOf({ modelYear: String(next + 1) })).toEqual({
      modelYear: `Yıl 1900 ile ${next} arasında olmalı.`,
    });
  });

  it.each([
    ["modelYear", ["1899", "-2019", "19", "2019.5", "abcd", ""]],
    ["mileageKm", ["-1", "1.000.000", "12,5", "12.5", "1e5", "0x10", "NaN"]],
    ["askingPrice", ["-1", "0", "100.000.000", "185.000,50", "Infinity"]],
    ["vehicleType", ["car", ""]],
    ["engineType", ["diesel"]],
    ["currency", ["XXX", "try"]],
    ["make", ["   ", "a".repeat(61), "a\nb", "a\u0000b"]],
    ["notes", ["a".repeat(2001), "a\u0000b"]],
  ] as const)("%s: mantıksız değeri reddeder", (field, values) => {
    for (const value of values) {
      expect(Object.keys(errorsOf({ [field]: value }) ?? {}), value).toEqual([
        field,
      ]);
    }
  });

  it("sınır değerlerini kabul eder", () => {
    expect(
      parse({
        modelYear: "1900",
        mileageKm: "0",
        askingPrice: "99999999",
        make: "a".repeat(60),
        notes: "a\r\n".repeat(999) + "aa",
      }).success,
    ).toBe(true);
  });
});

describe("ilan bağlantısı (T-17)", () => {
  it.each([
    "javascript:alert(1)",
    "JavaScript:alert(1)",
    "java\nscript:alert(1)",
    "data:text/html,<script>alert(1)</script>",
    "file:///etc/passwd",
    "ftp://ornek.com/ilan",
    "//ornek.com/ilan",
    "ornek.com/ilan",
    "http://",
    // İç adresler
    "http://localhost:3000",
    "http://sunucu/",
    "http://panel.local/",
    "http://db.internal./",
    "http://127.0.0.1/",
    "http://127.1/",
    "http://2130706433/",
    "http://0x7f.0.0.1/",
    "http://10.0.0.5/",
    "http://169.254.169.254/latest/meta-data/",
    "http://[::1]/",
    // Adrese gizlenmiş kullanıcı adı ve şifre
    "https://ornek.com@kotu.example/",
  ])("reddeder: %j", (listingUrl) => {
    expect(errorsOf({ listingUrl })).toEqual({
      listingUrl: motorcycleMessages.listingUrl,
    });
  });

  it("http ve https adresini kabul eder, boşluğu kodlar", () => {
    for (const [value, expected] of [
      ["http://ilan.example.com", "http://ilan.example.com/"],
      ["HTTPS://ilan.example.com/a b", "https://ilan.example.com/a%20b"],
    ]) {
      expect(parse({ listingUrl: value })).toMatchObject({
        data: { listingUrl: expected },
      });
    }
  });

  it("çok uzun adresi reddeder", () => {
    // Türkçe harfler kodlanınca 6 karakter olur; sınır kodlanmış adrese uygulanır.
    const listingUrl = `https://ornek.com/${"ş".repeat(400)}`;
    expect(errorsOf({ listingUrl })).toHaveProperty("listingUrl");
  });
});

it("fiyatı para birimiyle yazar", () => {
  expect(formatPrice(5000, "EUR")).toBe("5.000 €");
  expect(formatPrice(5000, "GBP")).toBe("5.000 GBP");
});

it("sayfa numarası: geçersiz değer ilk sayfadır", () => {
  expect(parsePageNumber("3")).toBe(3);
  for (const value of [undefined, "", "0", "-1", "1e3", "99999", ["2", "3"]]) {
    expect(parsePageNumber(value)).toBe(1);
  }
});
