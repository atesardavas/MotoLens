import "server-only";

import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/supabase/database.types";

import { fetchWithTimeout } from "./fetch-with-timeout";
import { readSupabaseEnv } from "./supabase-env";

/**
 * DİKKAT: Secret anahtar kullanır ve RLS'i ATLAR (K-01).
 * Yalnızca oturum ve sahiplik kontrolünden SONRA, analyses, analysis_images,
 * Storage yazımı, istek sınırı ve hesap silme için kullanılır. Her sorguya owner_id koşulu eklenir.
 * Tek istisna yönetici panelidir (admin-service): sahip yerine yönetici yetkisi denetlenir.
 */
export function createAdminClient() {
  return createClient<Database>(
    readSupabaseEnv("SUPABASE_URL"),
    readSupabaseEnv("SUPABASE_SECRET_KEY"),
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
      global: { fetch: fetchWithTimeout },
    },
  );
}
