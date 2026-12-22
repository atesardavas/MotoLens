import "server-only";

import { getDbErrorKind, type DbErrorKind } from "@/lib/db-errors";
import { createUserClient } from "@/lib/supabase/server";

type Result<T> = { data: T; error: null } | { data: null; error: DbErrorKind };

/** RLS'e ek olarak kimlik koşulu burada da yazılır (derinlemesine savunma). */
export async function getProfile(
  userId: string,
): Promise<Result<{ displayName: string | null }>> {
  const client = await createUserClient();
  const { data, error } = await client
    .from("profiles")
    .select("display_name")
    .eq("id", userId)
    .single();
  if (error) return { data: null, error: getDbErrorKind(error.code) };
  return { data: { displayName: data.display_name }, error: null };
}

export async function updateProfile(
  userId: string,
  { displayName }: { displayName: string | null },
): Promise<Result<{ displayName: string | null }>> {
  const client = await createUserClient();
  const { data, error } = await client
    .from("profiles")
    .update({ display_name: displayName })
    .eq("id", userId)
    .select("display_name")
    .single();
  if (error) return { data: null, error: getDbErrorKind(error.code) };
  return { data: { displayName: data.display_name }, error: null };
}
