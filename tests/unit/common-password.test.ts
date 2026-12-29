import { describe, expect, it } from "vitest";

import { isCommonPassword } from "@/lib/server/common-password";

describe("kolay tahmin edilen şifre", () => {
  it.each([
    "12345678",
    "1234567890",
    "87654321",
    "00000000",
    "aaaaaaaa",
    "abcdefgh",
    "12341234",
    "Password123!",
    "ŞİFRE1234",
    "sifre1234",
    "qwerty123",
    "Galatasaray1905",
    "FENERBAHÇE",
    "Istanbul34",
    "deneme123",
    "motosiklet",
  ])("%s reddedilir", (password) => {
    expect(isCommonPassword(password)).toBe(true);
  });

  it.each([
    "mavi kask 41 yokuş",
    "Zincir-Yagi-Pazar7",
    "k7#Vt2pQ",
    "istanbulda yağmur var",
    "19051907",
  ])("%s kabul edilir", (password) => {
    expect(isCommonPassword(password)).toBe(false);
  });

  it("e-posta adresinin kendisi veya adı şifre olamaz", () => {
    expect(isCommonPassword("ayse.kaya", "ayse.kaya@example.com")).toBe(true);
    expect(isCommonPassword("ayse.kaya", "baska@example.com")).toBe(false);
  });
});
