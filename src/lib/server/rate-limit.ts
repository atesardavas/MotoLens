import "server-only";

import { createHmac } from "node:crypto";

import { headers } from "next/headers";

import { createAdminClient } from "./supabase-admin";
import { readSupabaseEnv } from "./supabase-env";

/** Sınır değerleri: docs/KARAR_KAYITLARI.md K-17. */
const WINDOW_SECONDS = 15 * 60;
const ATTEMPTS = 5;
/** Aynı ağdaki (okul, ev) kişiler birbirini kilitlemesin diye daha geniştir. */
const WIDE_ATTEMPTS = 30;

export type RateLimitResult =
  { allowed: true } | { allowed: false; retryMinutes: number };

/** Fotoğraf yükleme: kullanıcı başına saatte 30 dosya (K-28) */
const UPLOAD_WINDOW_SECONDS = 60 * 60;
const UPLOADS = 30;

/** Günlük analiz sayaçları start_analysis içinde artar; kimlik orada da özetlenir. */
export const hashUserId = (userId: string) => hashSubject(userId);

type Counter = { action: string; subject: string; limit: number };

/** E-posta ve IP adresi veritabanına açık yazılmaz; anahtarlı özeti yazılır. */
function hashSubject(value: string): string {
  return createHmac("sha256", readSupabaseEnv("SUPABASE_SECRET_KEY"))
    .update(value)
    .digest("hex");
}

/** Vercel bu başlığı kendisi yazar; ziyaretçinin gönderdiği değeri geçirmez. */
async function getClientIp(): Promise<string> {
  const forwarded = (await headers()).get("x-forwarded-for");
  return forwarded?.split(",")[0].trim() || "bilinmiyor";
}

async function consume(
  counters: Counter[],
  windowSeconds = WINDOW_SECONDS,
): Promise<RateLimitResult> {
  const admin = createAdminClient();
  const results = await Promise.all(
    counters.map(({ action, subject, limit }) =>
      admin
        .rpc("consume_rate_limit", {
          p_action: action,
          p_subject: hashSubject(subject),
          p_limit: limit,
          p_window_seconds: windowSeconds,
        })
        .throwOnError(),
    ),
  );
  if (results.every(({ data }) => data === true)) return { allowed: true };
  // Sayaç sabit dilimlerle çalışır; kalan süre dilimin sonudur.
  const elapsed = (Date.now() / 1000) % windowSeconds;
  return {
    allowed: false,
    retryMinutes: Math.ceil((windowSeconds - elapsed) / 60),
  };
}

/**
 * Şifre denemesi. Asıl sayaç e-posta + ağdır. Hesabın genel sayacı yalnızca dar
 * sayaçlar izin verirse artar: tek ağdan ne kadar denenirse denensin, hesabın
 * sahibi başka ağdan girebilir (K-17).
 */
export async function limitLogin(email: string): Promise<RateLimitResult> {
  const ip = await getClientIp();
  const narrow = await consume([
    { action: "login", subject: `${email}|${ip}`, limit: ATTEMPTS },
    { action: "login-ip", subject: ip, limit: WIDE_ATTEMPTS },
  ]);
  if (!narrow.allowed) return narrow;
  return consume([
    { action: "login-email", subject: email, limit: WIDE_ATTEMPTS },
  ]);
}

/** E-posta gönderen bütün işlemler (kayıt, sıfırlama, yeniden gönderme) aynı hakkı kullanır. */
export async function limitEmail(email: string): Promise<RateLimitResult> {
  return consume([
    { action: "email", subject: email, limit: ATTEMPTS },
    { action: "email-ip", subject: await getClientIp(), limit: WIDE_ATTEMPTS },
  ]);
}

export async function limitEmailLink(): Promise<RateLimitResult> {
  return consume([
    { action: "link-ip", subject: await getClientIp(), limit: WIDE_ATTEMPTS },
  ]);
}

export async function limitPhotoUpload(
  userId: string,
): Promise<RateLimitResult> {
  return consume(
    [{ action: "photo-upload", subject: userId, limit: UPLOADS }],
    UPLOAD_WINDOW_SECONDS,
  );
}

/** Hesap silerken sorulan şifre: çalınmış bir oturumla şifre denenemesin. */
export async function limitAccountDeletion(
  userId: string,
): Promise<RateLimitResult> {
  return consume([
    { action: "account-delete", subject: userId, limit: ATTEMPTS },
  ]);
}

/** Oturumu açık kullanıcının küçük işlemleri */
export async function limitUserAction(
  action:
    | "new-password"
    | "profile"
    | "motorcycle"
    | "analysis"
    | "analysis-attempt"
    | "analysis-delete"
    | "photo-delete"
    | "admin-account",
  userId: string,
): Promise<RateLimitResult> {
  return consume([{ action, subject: userId, limit: WIDE_ATTEMPTS }]);
}
