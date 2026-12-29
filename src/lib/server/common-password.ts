import "server-only";

/**
 * Saldırganların ilk denediği şifreler. Supabase'in sızdırılmış şifre denetimi yalnızca
 * ücretli plandadır; bu küçük liste onun yerini tutmaz, en kolay tahminleri kapatır (K-65).
 * Karşılaştırmada büyük/küçük harf, Türkçe harf ve sondaki rakam/işaret farkı yok sayılır.
 */
const COMMON_WORDS = new Set([
  "password",
  "passw0rd",
  "p@ssw0rd",
  "p@ssword",
  "parola",
  "sifre",
  "sifrem",
  "sifresifre",
  "benimsifrem",
  "qwerty",
  "qwertyui",
  "qwertyuiop",
  "asdfgh",
  "asdfghjkl",
  "zxcvbnm",
  "1q2w3e4r",
  "1q2w3e4r5t",
  "1qaz2wsx",
  "q1w2e3r4",
  "abcdefgh",
  "abc",
  "abcd",
  "admin",
  "administrator",
  "welcome",
  "letmein",
  "iloveyou",
  "seniseviyorum",
  "askim",
  "askimaskim",
  "canim",
  "turkiye",
  "istanbul",
  "ankara",
  "galatasaray",
  "fenerbahce",
  "besiktas",
  "trabzonspor",
  "ataturk",
  "football",
  "baseball",
  "sunshine",
  "princess",
  "superman",
  "monkey",
  "dragon",
  "master",
  "test",
  "deneme",
  "motolens",
  "motosiklet",
]);

const fold = (value: string) =>
  value
    .toLocaleLowerCase("tr-TR")
    .replaceAll("ı", "i")
    .normalize("NFD")
    .replace(/\p{M}/gu, "");

/** 12345678, 87654321, aaaaaaaa: her adımda aynı kadar değişen karakterler */
function isSequence(value: string): boolean {
  const codes = Array.from(value, (char) => char.codePointAt(0) ?? 0);
  const step = codes[1] - codes[0];
  return (
    Math.abs(step) <= 1 &&
    codes.every(
      (code, index) => index === 0 || code - codes[index - 1] === step,
    )
  );
}

/** 12341234, abcabcabc: en çok 4 karakterlik parçanın yinelenmesi */
const isRepeated = (value: string) => /^(.{1,4})\1+$/u.test(value);

/** Tahmini çok kolay mı? E-posta ile aynı olan şifre de kolaydır. */
export function isCommonPassword(password: string, email?: string): boolean {
  const value = fold(password);
  if (value === "1234567890" || isSequence(value) || isRepeated(value)) {
    return true;
  }
  if (email && (value === fold(email) || value === fold(email.split("@")[0]))) {
    return true;
  }
  return (
    COMMON_WORDS.has(value) ||
    COMMON_WORDS.has(value.replace(/[\d!.?*_-]+$/, ""))
  );
}
