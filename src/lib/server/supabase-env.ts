import "server-only";

type SupabaseVariable =
  "SUPABASE_URL" | "SUPABASE_PUBLISHABLE_KEY" | "SUPABASE_SECRET_KEY";

/** Eksik ayarda yalnızca değişkenin adını söyler; değerini hiçbir yere yazmaz. */
export function readSupabaseEnv(name: SupabaseVariable): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Eksik ortam değişkeni: ${name}`);
  return value;
}
