import "server-only";

import {
  createServerClient,
  type CookieMethodsServer,
  type CookieOptions,
} from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

import { fetchWithTimeout } from "@/lib/server/fetch-with-timeout";
import { readSupabaseEnv } from "@/lib/server/supabase-env";

import type { Database } from "./database.types";

/** Paketin varsayılanı httpOnly: false olduğu için açıkça ayarlanır (K-06). */
export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
} as const satisfies CookieOptions;

/** Oturumu verilen çerezlerden okur. Sayfalar createUserClient, proxy bunu kullanır. */
export function createSessionClient(cookieMethods: CookieMethodsServer) {
  return createServerClient<Database>(
    readSupabaseEnv("SUPABASE_URL"),
    readSupabaseEnv("SUPABASE_PUBLISHABLE_KEY"),
    {
      cookieOptions: sessionCookieOptions,
      cookies: cookieMethods,
      global: { fetch: fetchWithTimeout },
    },
  );
}

export type UserClient = ReturnType<typeof createSessionClient>;

/**
 * Kullanıcının oturumuyla çalışır; RLS geçerlidir. Her istekte yenisi oluşturulur.
 * Kullanıcının kimliği istemciden değil, bu istemcinin oturumundan alınır.
 */
export async function createUserClient(): Promise<UserClient> {
  const cookieStore = await cookies();

  return createSessionClient({
    getAll: () => cookieStore.getAll(),
    setAll: (cookiesToSet) => {
      try {
        for (const { name, value, options } of cookiesToSet) {
          cookieStore.set(name, value, options);
        }
      } catch {
        // Server Component çerez yazamaz. Oturumu src/proxy.ts yeniler.
      }
    },
  });
}

/**
 * Oturumla ilgisi olmayan istekler için (kayıt, e-posta gönderme): çerez okumaz ve
 * yazmaz. Implicit akış, e-postadaki bağlantının başka cihazda da açılmasını sağlar.
 */
export function createSessionlessClient() {
  return createClient<Database>(
    readSupabaseEnv("SUPABASE_URL"),
    readSupabaseEnv("SUPABASE_PUBLISHABLE_KEY"),
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
        flowType: "implicit",
      },
      global: { fetch: fetchWithTimeout },
    },
  );
}
