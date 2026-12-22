import { describe, expect, it } from "vitest";

import {
  confirmLinkSchema,
  loginSchema,
  profileSchema,
  signUpSchema,
} from "@/lib/auth/schemas";
import { parseForm } from "@/lib/form-state";

function form(values: Record<string, string>) {
  const data = new FormData();
  for (const [name, value] of Object.entries(values)) data.set(name, value);
  return data;
}

function fieldErrors(result: ReturnType<typeof parseForm>) {
  return result.success ? {} : result.state.fieldErrors;
}

describe("kayıt formu", () => {
  it("e-postayı düzenler, şifreye dokunmaz", () => {
    const result = parseForm(
      signUpSchema,
      form({ email: " Ad@Ornek.COM ", password: " 1234567 " }),
    );
    expect(result).toEqual({
      success: true,
      data: { email: "ad@ornek.com", password: " 1234567 " },
    });
  });

  it("boş veya eksik alanda Türkçe mesaj verir", () => {
    const expected = {
      email: "E-posta adresini yaz.",
      password: "Bir şifre yaz.",
    };
    expect(fieldErrors(parseForm(signUpSchema, form({})))).toEqual(expected);
    expect(
      fieldErrors(parseForm(signUpSchema, form({ email: "", password: "" }))),
    ).toEqual(expected);
  });

  it("7 karakteri reddeder, 8 karakteri kabul eder", () => {
    const parse = (password: string) =>
      parseForm(signUpSchema, form({ email: "ad@ornek.com", password }));
    expect(fieldErrors(parse("1234567"))).toEqual({
      password: "Şifre kısa. En az 8 karakter yaz.",
    });
    expect(parse("12345678").success).toBe(true);
  });

  it("72 baytı aşan şifreyi reddeder", () => {
    const parse = (password: string) =>
      parseForm(signUpSchema, form({ email: "ad@ornek.com", password }));
    expect(parse("ş".repeat(36)).success).toBe(true);
    expect(parse("ş".repeat(37)).success).toBe(false);
  });

  it("alan yerine dosya gönderilirse boş sayar", () => {
    const data = form({ password: "12345678" });
    data.set("email", new File(["x"], "x.txt"));
    expect(fieldErrors(parseForm(signUpSchema, data))).toHaveProperty("email");
  });
});

it("giriş formu şifre uzunluğu kuralını söylemez", () => {
  expect(
    loginSchema.safeParse({ email: "ad@ornek.com", password: "1" }).success,
  ).toBe(true);
});

describe("profil formu", () => {
  it("boş adı null yapar, kenar boşluğunu siler", () => {
    expect(profileSchema.parse({ displayName: "   " }).displayName).toBeNull();
    expect(profileSchema.parse({ displayName: " Ayşe " }).displayName).toBe(
      "Ayşe",
    );
  });

  it("81 karakteri ve satır sonunu reddeder", () => {
    for (const displayName of ["a".repeat(81), "a\nb"]) {
      expect(profileSchema.safeParse({ displayName }).success).toBe(false);
    }
  });
});

it("e-posta bağlantısında yalnızca iki tür kabul edilir", () => {
  const token_hash = "a".repeat(56);
  expect(
    confirmLinkSchema.safeParse({ token_hash, type: "recovery" }).success,
  ).toBe(true);
  for (const link of [
    { token_hash, type: "magiclink" },
    { token_hash: "kısa", type: "email" },
    { type: "email" },
  ]) {
    expect(confirmLinkSchema.safeParse(link).success).toBe(false);
  }
});
