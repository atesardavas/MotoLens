import { z } from "zod";

/** Kuralın kendisi Supabase Auth ayarındadır; burada yalnızca erken uyarı verilir. */
export const MIN_PASSWORD_LENGTH = 8;
// Supabase şifrenin ilk 72 baytını kullanabilir; Türkçe harfler 2 bayttır.
const MAX_PASSWORD_BYTES = 72;

export const DISPLAY_NAME_MAX_LENGTH = 80;

export const emailMessages = {
  valueMissing: "E-posta adresini yaz.",
  typeMismatch: "Adres eksik. Örnek: ad@ornek.com",
};

export const newPasswordMessages = {
  valueMissing: "Bir şifre yaz.",
  tooShort: `Şifre kısa. En az ${MIN_PASSWORD_LENGTH} karakter yaz.`,
  tooCommon:
    "Bu şifre çok kolay tahmin edilir. Sana özel, daha uzun bir şifre yaz.",
};

const email = z
  .string()
  .trim()
  .min(1, emailMessages.valueMissing)
  .max(254, "Adres çok uzun. Kontrol edip yeniden yaz.")
  .toLowerCase()
  .pipe(z.email(emailMessages.typeMismatch));

const newPassword = z
  .string()
  .min(1, newPasswordMessages.valueMissing)
  .min(MIN_PASSWORD_LENGTH, newPasswordMessages.tooShort)
  .refine(
    (value) => new TextEncoder().encode(value).length <= MAX_PASSWORD_BYTES,
    "Şifre çok uzun. Daha kısa bir şifre yaz.",
  );

// Uzunluk kuralı söylenmez; kısa şifre yanlış şifre gibi davranır.
const currentPassword = z
  .string()
  .min(1, "Şifreni yaz.")
  .max(1000, "Şifre çok uzun.");

export const loginSchema = z.object({ email, password: currentPassword });

export const deleteAccountSchema = z.object({ password: currentPassword });

export const signUpSchema = z.object({ email, password: newPassword });

export const emailSchema = z.object({ email });

export const newPasswordSchema = z.object({ password: newPassword });

export const profileSchema = z.object({
  displayName: z
    .string()
    .trim()
    .max(
      DISPLAY_NAME_MAX_LENGTH,
      `Ad uzun. En fazla ${DISPLAY_NAME_MAX_LENGTH} karakter yaz.`,
    )
    .regex(/^\P{Cc}*$/u, "Adda kullanılamayan bir karakter var.")
    .transform((value) => value || null),
});

export const confirmLinkSchema = z.object({
  token_hash: z.string().regex(/^[\w-]{20,200}$/),
  type: z.enum(["email", "recovery"]),
});
