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

async function consume(counters: Counter[]): Promise<RateLimitResult> {
  const admin = createAdminClient();
  const results = await Promise.all(
    counters.map(({ action, subject, limit }) =>
      admin
        .rpc("consume_rate_limit", {
          p_action: action,
          p_subject: hashSubject(subject),
          p_limit: limit,
          p_window_seconds: WINDOW_SECONDS,
        })
        .throwOnError(),
    ),
  );
  if (results.every(({ data }) => data === true)) return { allowed: true };
  // Sayaç sabit 15 dakikalık dilimlerle çalışır; kalan süre dilimin sonudur.
  const elapsed = (Date.now() / 1000) % WINDOW_SECONDS;
  return {
    allowed: false,
    retryMinutes: Math.ceil((WINDOW_SECONDS - elapsed) / 60),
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

/** Oturumu açık kullanıcının küçük form işlemleri */
export async function limitUserAction(
  action: "new-password" | "profile" | "motorcycle",
  userId: string,
): Promise<RateLimitResult> {
  return consume([{ action, subject: userId, limit: WIDE_ATTEMPTS }]);
}
