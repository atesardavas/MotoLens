import "server-only";

import { z } from "zod";

import { getDbErrorKind, type DbErrorKind } from "@/lib/db-errors";
import type { AnalysisPhoto } from "@/lib/photo";
import type { Enums } from "@/lib/supabase/database.types";
import { createUserClient } from "@/lib/supabase/server";

import { getMotorcycle } from "./motorcycle-service";
import { signPreviews } from "./photo-service";
import { createAdminClient } from "./supabase-admin";

type Result<T> = { data: T; error: null } | { data: null; error: DbErrorKind };

/**
 * Motosikletin taslağını açar; yoksa oluşturur. Yarım kalan taslağın fotoğrafları
 * böylece kaybolmaz ve taslaklar birikmez (K-27).
 */
export async function openDraft(
  ownerId: string,
  motorcycleId: string,
): Promise<Result<{ id: string }>> {
  // Sahiplik kontrolü: kullanıcının oturumuyla ve RLS altında okunur.
  const motorcycle = await getMotorcycle(ownerId, motorcycleId);
  if (motorcycle.error) return motorcycle;

  const client = await createUserClient();
  const findDraft = () =>
    client
      .from("analyses")
      .select("id")
      .eq("owner_id", ownerId)
      .eq("motorcycle_id", motorcycleId)
      .eq("status", "draft")
      .limit(1)
      .maybeSingle();
  const existing = await findDraft();
  if (existing.error) {
    return { data: null, error: getDbErrorKind(existing.error.code) };
  }
  if (existing.data) return { data: existing.data, error: null };

  const { data, error } = await createAdminClient()
    .from("analyses")
    .insert({ owner_id: ownerId, motorcycle_id: motorcycleId })
    .select("id")
    .single();
  if (!error) return { data, error: null };
  const kind = getDbErrorKind(error.code);
  if (kind === "duplicate") {
    // Aynı anda gelen başka bir istek taslağı açmış; o taslak kullanılır.
    const opened = await findDraft();
    if (opened.data) return { data: opened.data, error: null };
  }
  return { data: null, error: kind };
}

export type AnalysisDetail = {
  id: string;
  status: Enums<"analysis_status">;
  motorcycle: { make: string; model: string };
  photos: AnalysisPhoto[];
};

/** Kullanıcının oturumuyla, tek sorguda okur; önizleme bağlantıları tek istekte üretilir. */
export async function getAnalysis(
  ownerId: string,
  id: string,
): Promise<Result<AnalysisDetail>> {
  if (!z.uuid().safeParse(id).success) {
    return { data: null, error: "not_found" };
  }
  const client = await createUserClient();
  const { data, error } = await client
    .from("analyses")
    .select(
      "id, status, motorcycle:motorcycles(make, model), images:analysis_images(id, sort_order, preview_path)",
    )
    .eq("id", id)
    .eq("owner_id", ownerId)
    .order("sort_order", { referencedTable: "analysis_images" })
    .single();
  if (error) return { data: null, error: getDbErrorKind(error.code) };

  const urls = await signPreviews(
    client,
    data.images.map((image) => image.preview_path),
  );
  return {
    data: {
      id: data.id,
      status: data.status,
      motorcycle: data.motorcycle,
      photos: data.images.map((image) => ({
        id: image.id,
        sortOrder: image.sort_order,
        previewUrl: urls.get(image.preview_path) ?? null,
      })),
    },
    error: null,
  };
}
