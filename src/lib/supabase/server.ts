import "server-only";

import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";

import { readSupabaseEnv } from "@/lib/server/supabase-env";

import type { Database } from "./database.types";

/** Paketin varsayılanı httpOnly: false olduğu için açıkça ayarlanır (K-06). */
export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
} as const satisfies CookieOptions;

/**
 * Kullanıcının oturumuyla çalışır; RLS geçerlidir. Her istekte yenisi oluşturulur.
 * Kullanıcının kimliği istemciden değil, bu istemcinin oturumundan alınır.
 */
export async function createUserClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(
    readSupabaseEnv("SUPABASE_URL"),
    readSupabaseEnv("SUPABASE_PUBLISHABLE_KEY"),
    {
      cookieOptions: sessionCookieOptions,
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (cookiesToSet) => {
          try {
            for (const { name, value, options } of cookiesToSet) {
              cookieStore.set(name, value, options);
            }
          } catch {
            // Server Component çerez yazamaz. Oturumu yenileme FAZ-04'te proxy'dedir.
          }
        },
      },
    },
  );
}
