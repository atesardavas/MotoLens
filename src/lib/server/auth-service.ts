import "server-only";

import {
  isAuthRetryableFetchError,
  type AuthError,
} from "@supabase/supabase-js";

import {
  createSessionlessClient,
  createUserClient,
} from "@/lib/supabase/server";

import { createAdminClient } from "./supabase-admin";

/** Supabase'e ulaşılamadı. Yanıt e-postaya bağlı olmadığı için kullanıcıya söylenebilir. */
export class AuthUnavailableError extends Error {}

/** E-posta, şifre veya bağlantı içermez; yalnızca işlem adı ve hata kodu. */
function logAuthError(operation: string, error: AuthError) {
  console.error(`[auth] ${operation}: ${error.code ?? error.status ?? "?"}`);
}

const GATEWAY_ERRORS = [0, 502, 503, 504];

/**
 * Kayıtlı adreste şifre karşılaştırılır veya e-posta gönderilir; bu, yanıtı
 * yavaşlatır. Kayıtlı ve kayıtsız adres süreden ayırt edilmesin diye başarısız
 * girişler ve e-posta istekleri en az bu kadar sürer (T-11).
 */
export const MIN_AUTH_RESPONSE_MS = 1_200;

async function waitForMinimum(startedAt: number): Promise<void> {
  const remaining = MIN_AUTH_RESPONSE_MS - (performance.now() - startedAt);
  if (remaining > 0) {
    await new Promise((resolve) => setTimeout(resolve, remaining));
  }
}

type Credentials = { email: string; password: string };

export async function signIn(
  credentials: Credentials,
): Promise<"ok" | "invalid"> {
  const startedAt = performance.now();
  const client = await createUserClient();
  const { error } = await client.auth.signInWithPassword(credentials);
  if (!error) return "ok"; // Doğru giriş bekletilmez
  await waitForMinimum(startedAt);
  // Doğrulanmamış hesap ayrıca söylenmez: bir adresle kayıt olup aynı şifreyle giriş
  // deneyen kişi, adresin daha önce kayıtlı olup olmadığını anlardı (T-11).
  if (error.code === "email_not_confirmed") return "invalid";
  if (error.code === "invalid_credentials") return "invalid";
  // Yöneticinin kapattığı hesap (K-66). Kapalı olduğu söylenirse adresin kayıtlı olduğu
  // da anlaşılırdı.
  if (error.code === "user_banned") return "invalid";
  logAuthError("sign-in", error);
  if (isAuthRetryableFetchError(error) || error.status === 429) {
    throw new AuthUnavailableError();
  }
  return "invalid";
}

/**
 * Geri alınamayan işlemden önce şifreyi yeniden sorar. Kullanıcının oturumuna dokunmaz;
 * deneme için açılan oturum hemen kapatılır.
 */
export async function verifyPassword(
  { id, email }: { id: string; email: string },
  password: string,
): Promise<boolean> {
  const client = createSessionlessClient();
  const { data, error } = await client.auth.signInWithPassword({
    email,
    password,
  });
  if (error?.code === "invalid_credentials") return false;
  if (error) {
    // Hizmet hatası "şifre yanlış" gibi gösterilmez.
    logAuthError("verify-password", error);
    throw new AuthUnavailableError();
  }
  const closed = await client.auth.signOut({ scope: "local" });
  if (closed.error) logAuthError("verify-password-close", closed.error);
  return data.user.id === id;
}

/**
 * DİKKAT: geri alınamaz. Yalnızca oturum sahibinin kimliğiyle ve şifre doğrulandıktan
 * sonra çağrılır (deletion-service). Bağlı kayıtlar zincirleme silinir (K-04).
 */
export async function deleteAuthUser(id: string): Promise<boolean> {
  const { error } = await createAdminClient().auth.admin.deleteUser(id);
  if (error) logAuthError("delete-user", error);
  return error === null;
}

/** Bu oturumu kapatır; kullanıcının diğer cihazları açık kalır. */
export async function signOut(): Promise<void> {
  const client = await createUserClient();
  // "local": çerez, ağ isteğinden önce silinir; ağ hatası çıkışı engellemez.
  const { error } = await client.auth.signOut({ scope: "local" });
  if (error) logAuthError("sign-out", error);
}

async function runEmailRequest(
  operation: string,
  request: () => Promise<{ error: AuthError | null }>,
): Promise<AuthError | null> {
  const startedAt = performance.now();
  const { error } = await request();
  await waitForMinimum(startedAt);
  if (error) {
    logAuthError(operation, error);
    if (GATEWAY_ERRORS.includes(error.status ?? 0)) {
      throw new AuthUnavailableError();
    }
  }
  return error;
}

/**
 * Yalnızca adresin kayıtlı olup olmamasına bağlı OLMAYAN hatalar döner. Diğerleri
 * (örneğin "çok sık gönderim") hesabı ele verebilir; başarı gibi yanıtlanır ve loglanır.
 */
export async function signUp(
  credentials: Credentials,
): Promise<"sent" | "weak_password" | "invalid_email"> {
  const error = await runEmailRequest("sign-up", () =>
    createSessionlessClient().auth.signUp(credentials),
  );
  if (error?.code === "weak_password") return "weak_password";
  if (error?.code === "email_address_invalid") return "invalid_email";
  return "sent";
}

export async function resendConfirmation(email: string): Promise<void> {
  await runEmailRequest("resend", () =>
    createSessionlessClient().auth.resend({ type: "signup", email }),
  );
}

export async function sendPasswordReset(email: string): Promise<void> {
  await runEmailRequest("password-reset", () =>
    createSessionlessClient().auth.resetPasswordForEmail(email),
  );
}

/** Tek kullanımlık bağlantıyı doğrular ve oturum açar. */
export async function confirmEmailLink(link: {
  token_hash: string;
  type: "email" | "recovery";
}): Promise<"ok" | "invalid"> {
  const client = await createUserClient();
  const { error } = await client.auth.verifyOtp(link);
  if (!error) return "ok";
  logAuthError(`confirm-${link.type}`, error);
  if (isAuthRetryableFetchError(error)) throw new AuthUnavailableError();
  return "invalid";
}

export async function setNewPassword(
  password: string,
): Promise<"ok" | "same_password" | "weak_password" | "expired"> {
  const client = await createUserClient();
  const { error } = await client.auth.updateUser({ password });
  if (!error) {
    // Şifre çalındığı için değiştirilmiş olabilir: diğer cihazlardaki oturumlar kapanır.
    const others = await client.auth.signOut({ scope: "others" });
    if (others.error) logAuthError("sign-out-others", others.error);
    return "ok";
  }
  if (error.code === "same_password") return "same_password";
  if (error.code === "weak_password") return "weak_password";
  logAuthError("new-password", error);
  if (isAuthRetryableFetchError(error)) throw new AuthUnavailableError();
  return "expired";
}
