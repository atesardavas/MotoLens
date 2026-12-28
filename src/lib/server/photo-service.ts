import "server-only";

import { randomUUID } from "node:crypto";

import { z } from "zod";

import { getDbErrorKind } from "@/lib/db-errors";
import {
  PHOTO_MAX_COUNT,
  type AnalysisPhoto,
  type PhotoErrorCode,
} from "@/lib/photo";
import { createUserClient, type UserClient } from "@/lib/supabase/server";

import { STORED_TYPE, type ProcessedPhoto } from "./photo-processing";
import { createAdminClient } from "./supabase-admin";

type Result<T> =
  { data: T; error: null } | { data: null; error: PhotoErrorCode };

export const PHOTO_BUCKET = "analysis-images";
/** Güvenlik kuralı: en fazla 10 dakika */
export const PHOTO_URL_SECONDS = 10 * 60;

const UNIQUE_VIOLATION = "23505";
/** Kimlik kısıtı; aynı kodu veren sıra (sort_order) kısıtından adıyla ayrılır. */
const PRIMARY_KEY = "analysis_images_pkey";
const NOT_DRAFT = "55000"; // require_draft_analysis tetikleyicisi

const fail = (error: PhotoErrorCode) => ({ data: null, error }) as const;

function toPhotoError(code: string): PhotoErrorCode {
  if (code === NOT_DRAFT) return "not_draft";
  const kind = getDbErrorKind(code);
  if (kind === "session_expired") return "signed_out";
  // "in_use" (foreign key): analiz bu arada silinmiş.
  if (kind === "not_found" || kind === "forbidden" || kind === "in_use") {
    return "not_found";
  }
  return "server";
}

/** Kısa ömürlü bağlantılar. Kullanıcının oturumuyla üretilir; Storage policy'si de denetler. */
export async function signPhotos(
  client: UserClient,
  paths: string[],
): Promise<Map<string, string>> {
  if (paths.length === 0) return new Map();
  const { data } = await client.storage
    .from(PHOTO_BUCKET)
    .createSignedUrls(paths, PHOTO_URL_SECONDS);
  return new Map(
    (data ?? []).flatMap(({ path, signedUrl }) =>
      path && signedUrl ? [[path, signedUrl] as const] : [],
    ),
  );
}

type DraftImage = {
  id: string;
  sortOrder: number;
  fullPath: string;
  previewPath: string;
};

/**
 * Yazmadan önceki zorunlu kontrol: analiz bu kullanıcının mı ve taslak mı? Yazma RLS'i
 * atladığı için (K-01) her yazma işlemi buradan geçer.
 */
export async function getOwnDraft(
  ownerId: string,
  analysisId: string,
): Promise<Result<{ images: DraftImage[] }>> {
  if (!z.uuid().safeParse(analysisId).success) return fail("not_found");
  const client = await createUserClient();
  const { data, error } = await client
    .from("analyses")
    .select(
      "status, images:analysis_images(id, sortOrder:sort_order, fullPath:storage_path, previewPath:preview_path)",
    )
    .eq("id", analysisId)
    .eq("owner_id", ownerId)
    .single();
  if (error) return fail(toPhotoError(error.code));
  if (data.status !== "draft") return fail("not_draft");
  return { data: { images: data.images }, error: null };
}

/** Kaydı ekranda gösterilecek hale getirir. */
export async function toPhoto({
  id,
  sortOrder,
  previewPath,
}: Omit<DraftImage, "fullPath">): Promise<AnalysisPhoto> {
  const urls = await signPhotos(await createUserClient(), [previewPath]);
  return { id, sortOrder, previewUrl: urls.get(previewPath) ?? null };
}

/** Tam boy fotoğrafın kısa ömürlü bağlantısı; yalnızca kullanıcı isteyince üretilir. */
export async function getFullPhotoUrl(
  ownerId: string,
  analysisId: string,
  photoId: string,
): Promise<Result<string>> {
  if (![analysisId, photoId].every((id) => z.uuid().safeParse(id).success)) {
    return fail("not_found");
  }
  const client = await createUserClient();
  const { data, error } = await client
    .from("analysis_images")
    .select("fullPath:storage_path")
    .eq("id", photoId)
    .eq("analysis_id", analysisId)
    .eq("owner_id", ownerId)
    .single();
  if (error) return fail(toPhotoError(error.code));
  const urls = await signPhotos(client, [data.fullPath]);
  const url = urls.get(data.fullPath);
  return url ? { data: url, error: null } : fail("server");
}

/** Dosyaları siler; olmayan dosya hata değildir, bu yüzden güvenle tekrar denenir. */
export async function removeFiles(paths: string[]): Promise<boolean> {
  const bucket = createAdminClient().storage.from(PHOTO_BUCKET);
  const { error } = await bucket.remove(paths);
  return error === null;
}

/** Yarım kalan yüklemenin dosyalarını toplar. */
async function discardFiles(paths: string[]): Promise<void> {
  if ((await removeFiles(paths)) || (await removeFiles(paths))) return;
  // Dosya yolu kullanıcı kimliği içerir; loga yazılmaz.
  console.error("[foto] yarım kalan yükleme temizlenemedi");
}

type SaveOptions = {
  /** Kaydın kimliği; dosya adı değildir. Dosya adını sunucu üretir. */
  id?: string;
  /** Kullanıcı yüklemeyi iptal ederse kayıt oluşmaz. */
  signal?: AbortSignal;
};

/** Önce iki dosya, sonra kayıt yazılır. Bir adım olmazsa dosyalar silinir. */
export async function savePhoto(
  ownerId: string,
  analysisId: string,
  photo: ProcessedPhoto,
  { id = randomUUID(), signal }: SaveOptions = {},
): Promise<Result<AnalysisPhoto>> {
  const draft = await getOwnDraft(ownerId, analysisId);
  if (draft.error) return draft;
  const saved = draft.data.images.find((image) => image.id === id);
  if (saved) return { data: await toPhoto(saved), error: null };
  const taken = new Set(draft.data.images.map((image) => image.sortOrder));
  if (taken.size >= PHOTO_MAX_COUNT) return fail("too_many");

  const folder = `${ownerId}/${analysisId}`;
  const fullPath = `${folder}/${randomUUID()}.webp`;
  const previewPath = `${folder}/${randomUUID()}.webp`;
  const paths = [fullPath, previewPath];

  const admin = createAdminClient();
  const bucket = admin.storage.from(PHOTO_BUCKET);
  // Yerel Storage imzalı bağlantıda bu değeri yazmaz, "Expires" ile bağlantının ömrünü
  // yazar. "0", başka bir yanıtta varsayılan 1 saatlik önbelleği önler.
  const options = { contentType: STORED_TYPE, cacheControl: "0" };
  const uploads = await Promise.all([
    bucket.upload(fullPath, photo.full, options),
    bucket.upload(previewPath, photo.preview, options),
  ]);
  if (uploads.some(({ error }) => error) || signal?.aborted) {
    await discardFiles(paths);
    return fail("server");
  }

  // Aynı anda gelen yüklemeler aynı sırayı isteyebilir; veritabanı birini reddeder
  // ve sıradaki boş yer denenir. Böylece 6 sınırı hiçbir durumda aşılmaz.
  for (let sortOrder = 0; sortOrder < PHOTO_MAX_COUNT; sortOrder++) {
    if (taken.has(sortOrder)) continue;
    const { error } = await admin.from("analysis_images").insert({
      id,
      owner_id: ownerId,
      analysis_id: analysisId,
      storage_path: fullPath,
      preview_path: previewPath,
      mime_type: STORED_TYPE,
      size_bytes: photo.full.byteLength,
      sort_order: sortOrder,
    });
    if (!error) {
      return {
        data: await toPhoto({ id, sortOrder, previewPath }),
        error: null,
      };
    }
    if (
      error.code === UNIQUE_VIOLATION &&
      error.message.includes(PRIMARY_KEY)
    ) {
      // Aynı yükleme aynı anda iki kez gelmiş; bu isteğin dosyaları fazladır.
      await discardFiles(paths);
      const current = await getOwnDraft(ownerId, analysisId);
      if (current.error) return current;
      const twin = current.data.images.find((image) => image.id === id);
      // Kimlik başka bir analizdeyse o fotoğraf hakkında bilgi verilmez.
      return twin ? { data: await toPhoto(twin), error: null } : fail("server");
    }
    if (error.code !== UNIQUE_VIOLATION) {
      // Yanıt kaybolduysa kayıt yazılmış olabilir; dosyasız kayıt bırakılmaz.
      await admin
        .from("analysis_images")
        .delete()
        .eq("storage_path", fullPath)
        .eq("owner_id", ownerId);
      await discardFiles(paths);
      return fail(toPhotoError(error.code));
    }
  }
  await discardFiles(paths);
  return fail("too_many");
}

/**
 * Önce "siliniyor" işareti, sonra dosyalar, en son kayıt silinir (T-14). Dosyalar
 * silinemezse kayıt kalır ve kullanıcı yeniden deneyebilir; sahipsiz dosya oluşmaz.
 * İşaret başlatmayla veritabanında sıraya girer (K-32): analiz başladıysa işaret
 * reddedilir ve dosyaya dokunulmaz; işaret yazıldıysa analiz başlamaz.
 */
export async function deletePhoto(
  ownerId: string,
  analysisId: string,
  photoId: string,
): Promise<Result<{ id: string }>> {
  const draft = await getOwnDraft(ownerId, analysisId);
  if (draft.error) return draft;
  const image = draft.data.images.find(({ id }) => id === photoId);
  if (!image) return fail("not_found");

  const admin = createAdminClient();
  const marked = await admin
    .from("analysis_images")
    .update({ deleting_at: new Date().toISOString() })
    .eq("id", image.id)
    .eq("analysis_id", analysisId)
    .eq("owner_id", ownerId)
    .select("id");
  if (marked.error) return fail(toPhotoError(marked.error.code));
  if (marked.data.length === 0) return fail("not_found");

  if (!(await removeFiles([image.fullPath, image.previewPath])))
    return fail("server");
  const { error } = await admin
    .from("analysis_images")
    .delete()
    .eq("id", image.id)
    .eq("analysis_id", analysisId)
    .eq("owner_id", ownerId);
  if (error) return fail(toPhotoError(error.code));
  return { data: { id: image.id }, error: null };
}
