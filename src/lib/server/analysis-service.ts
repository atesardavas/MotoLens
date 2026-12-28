import "server-only";

import { z } from "zod";

import type { AnalysisReport, StartErrorCode } from "@/lib/analysis";
import { getDbErrorKind, type DbErrorKind } from "@/lib/db-errors";
import type { AnalysisPhoto } from "@/lib/photo";
import type { Enums } from "@/lib/supabase/database.types";
import { createUserClient } from "@/lib/supabase/server";

import {
  DAILY_ANALYSES_PER_USER,
  DAILY_ANALYSES_TOTAL,
  STALE_SECONDS,
} from "./ai/limits";
import { readReport } from "./ai/report-schema";
import { getMotorcycle } from "./motorcycle-service";
import { signPhotos } from "./photo-service";
import { hashUserId } from "./rate-limit";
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

export type AnalysisState = {
  status: Enums<"analysis_status">;
  errorCode: string | null;
};

/**
 * Süresi geçen "pending"/"processing" kaydını "failed" yapar (K-03). Ayrı zamanlayıcı
 * yoktur; kayıt okunurken bakılır. Bu arada değişen kayda dokunmaz.
 */
async function expireIfStalled(
  ownerId: string,
  row: { id: string; updated_at: string } & AnalysisState,
): Promise<AnalysisState> {
  const { id, status, errorCode, updated_at } = row;
  const isActive = status === "pending" || status === "processing";
  const age = Date.now() - Date.parse(updated_at);
  if (!isActive || age <= STALE_SECONDS * 1000) return { status, errorCode };

  const { data } = await createAdminClient()
    .from("analyses")
    .update({ status: "failed", error_code: "stalled" })
    .eq("id", id)
    .eq("owner_id", ownerId)
    .eq("status", status)
    .eq("updated_at", updated_at)
    .select("status, errorCode:error_code")
    .maybeSingle();
  return data ?? { status, errorCode };
}

/** Durum sorgusu: kullanıcının oturumuyla, tek kayıt. */
export async function getAnalysisState(
  ownerId: string,
  id: string,
): Promise<Result<AnalysisState>> {
  if (!z.uuid().safeParse(id).success) {
    return { data: null, error: "not_found" };
  }
  const client = await createUserClient();
  const { data, error } = await client
    .from("analyses")
    .select("id, status, errorCode:error_code, updated_at")
    .eq("id", id)
    .eq("owner_id", ownerId)
    .single();
  if (error) return { data: null, error: getDbErrorKind(error.code) };
  return { data: await expireIfStalled(ownerId, data), error: null };
}

const START_ERRORS: Record<string, StartErrorCode | "not_found"> = {
  not_found: "not_found",
  already_started: "already_started",
  no_photos: "no_photos",
  photo_deleting: "photo_deleting",
  busy: "busy",
  user_limit: "user_limit",
  app_limit: "app_limit",
};

/**
 * draft/failed → pending. Sahiplik burada kullanıcının oturumuyla, sonra fonksiyonda
 * bir kez daha denetlenir. Fotoğraf, eşzamanlılık, günlük sınır ve durum geçişi
 * veritabanında tek işlemdir: iki istekten yalnızca biri başlatır (K-32).
 */
export async function startAnalysis(
  ownerId: string,
  id: string,
): Promise<
  | { data: { attempt: string }; error: null }
  | { data: null; error: DbErrorKind | StartErrorCode }
> {
  const owned = await getAnalysisState(ownerId, id);
  if (owned.error) return owned;

  const { data, error } = await createAdminClient()
    .rpc("start_analysis", {
      p_owner_id: ownerId,
      p_analysis_id: id,
      p_subject: hashUserId(ownerId),
      p_user_daily_limit: DAILY_ANALYSES_PER_USER,
      p_app_daily_limit: DAILY_ANALYSES_TOTAL,
      p_stale_seconds: STALE_SECONDS,
    })
    .single();
  if (error) return { data: null, error: getDbErrorKind(error.code) };
  if (data.outcome === "started") {
    return { data: { attempt: data.attempt }, error: null };
  }
  return { data: null, error: START_ERRORS[data.outcome] ?? "unknown" };
}

export type AnalysisDetail = {
  id: string;
  status: Enums<"analysis_status">;
  errorCode: string | null;
  motorcycle: { id: string; make: string; model: string };
  /** `sort_order` sırasında; bulgunun `photoIndex` değeri bu dizideki yerdir. */
  photos: AnalysisPhoto[];
  completedAt: string | null;
  /** "completed" iken null: kayıt bozuk, rapor gösterilemez. */
  report: AnalysisReport | null;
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
      "id, status, errorCode:error_code, updated_at, completed_at, result, motorcycle:motorcycles(id, make, model), images:analysis_images(id, sort_order, preview_path)",
    )
    .eq("id", id)
    .eq("owner_id", ownerId)
    .order("sort_order", { referencedTable: "analysis_images" })
    .single();
  if (error) return { data: null, error: getDbErrorKind(error.code) };

  // Önizleme yalnızca taslak ve rapor ekranında gösterilir.
  const [state, urls] = await Promise.all([
    expireIfStalled(ownerId, data),
    signPhotos(
      client,
      data.status === "draft" || data.status === "completed"
        ? data.images.map((image) => image.preview_path)
        : [],
    ),
  ]);
  const report =
    data.status === "completed"
      ? readReport(data.result, data.images.length)
      : null;
  if (data.status === "completed" && !report) {
    // İçerik kişisel olabilir; loga yalnızca olay yazılır.
    console.error("[rapor] kayıtlı sonuç doğrulanamadı");
  }
  return {
    data: {
      id: data.id,
      ...state,
      completedAt: data.completed_at,
      report,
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
