import "server-only";

import { isAuthRetryableFetchError } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { cache } from "react";

import { loginPath } from "@/lib/auth/routes";
import { createUserClient, type UserClient } from "@/lib/supabase/server";

export type SessionUser = {
  id: string;
  email: string;
  /** E-postadaki bağlantıyla son kaç saniye içinde giriş yapıldı? Yapılmadıysa null. */
  emailLinkAgeSeconds: number | null;
};

export type SessionResult =
  | { status: "active"; user: SessionUser }
  | { status: "none" }
  /** Supabase'e ulaşılamadı; oturumun geçerli olup olmadığı bilinmiyor. */
  | { status: "unavailable" };

// Paket, ağ hatasında oturum yenilemeyi 30 saniyeye kadar dener; o kadar bekletmeyiz.
const MAX_WAIT_MS = 5_000;

/** Tarayıcıdaki çerez oturum çerezi mi? (uzun oturum .0, .1 diye bölünür) */
export function isSessionCookie(name: string): boolean {
  return /^sb-.+-auth-token(\.\d+)?$/.test(name);
}

/**
 * Oturumun okunduğu tek yer; proxy ve sayfalar bunu kullanır. İmza burada, açık
 * anahtarla doğrulanır: her istekte Supabase'e gidilmez. Süresi dolan oturum yenilenir.
 */
export async function readSession(client: UserClient): Promise<SessionResult> {
  let timer: NodeJS.Timeout | undefined;
  const timeout = new Promise<"timeout">((resolve) => {
    timer = setTimeout(() => resolve("timeout"), MAX_WAIT_MS);
  });
  try {
    const result = await Promise.race([client.auth.getClaims(), timeout]);
    if (result === "timeout") return { status: "unavailable" };
    if (result.error) {
      return {
        status: isAuthRetryableFetchError(result.error)
          ? "unavailable"
          : "none",
      };
    }
    const claims = result.data?.claims;
    if (!claims || claims.role !== "authenticated") return { status: "none" };
    return {
      status: "active",
      user: {
        id: claims.sub,
        email: claims.email ?? "",
        emailLinkAgeSeconds: getEmailLinkAge(claims.amr),
      },
    };
  } finally {
    clearTimeout(timer);
  }
}

/** amr: oturumun hangi yöntemle ve ne zaman açıldığı. */
function getEmailLinkAge(amr: unknown): number | null {
  if (!Array.isArray(amr)) return null;
  for (const entry of amr as unknown[]) {
    if (
      typeof entry === "object" &&
      entry !== null &&
      "method" in entry &&
      "timestamp" in entry &&
      (entry.method === "otp" || entry.method === "recovery") &&
      typeof entry.timestamp === "number"
    ) {
      return Date.now() / 1000 - entry.timestamp;
    }
  }
  return null;
}

/** Aynı sayfa çiziminde birden çok kez çağrılsa da oturum bir kez okunur. */
export const getSession = cache(async () =>
  readSession(await createUserClient()),
);

/**
 * Korunan her sayfa ve server action bununla başlar. Proxy'deki kontrol yalnızca
 * erken yönlendirmedir; asıl kontrol budur.
 */
export async function requireUser(returnTo: string): Promise<SessionUser> {
  const session = await getSession();
  if (session.status === "active") return session.user;
  if (session.status === "none") {
    redirect(loginPath(returnTo, "oturum-bitti"));
  }
  throw new Error("Oturum hizmetine ulaşılamadı");
}

// Bağlantı 1 saat geçerlidir; açıldıktan sonra yeni şifre için bu kadar süre vardır.
const NEW_PASSWORD_WINDOW_SECONDS = 15 * 60;

/** Yeni şifre yalnızca e-postadaki bağlantı yeni açılmışsa belirlenebilir. */
export async function requireEmailLinkUser(): Promise<SessionUser> {
  const session = await getSession();
  if (session.status === "unavailable") {
    throw new Error("Oturum hizmetine ulaşılamadı");
  }
  if (
    session.status !== "active" ||
    session.user.emailLinkAgeSeconds === null ||
    session.user.emailLinkAgeSeconds > NEW_PASSWORD_WINDOW_SECONDS
  ) {
    redirect("/sifremi-unuttum?durum=gecersiz");
  }
  return session.user;
}
