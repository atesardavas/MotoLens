import "server-only";

import { z } from "zod";

import { getDbErrorKind, type DbErrorKind } from "@/lib/db-errors";
import { motorcycleIdSchema } from "@/lib/motorcycle-schema";
import { createUserClient } from "@/lib/supabase/server";

import { deleteAuthUser, verifyPassword } from "./auth-service";
import { PHOTO_BUCKET, removeFiles } from "./photo-service";
import { createAdminClient } from "./supabase-admin";

/**
 * Kalıcı silme (T-14). Sıra her yerde aynıdır: önce dosyalar, sonra kayıt. Bir adım
 * olmazsa sonrakine geçilmez; işlem baştan güvenle yeniden denenir.
 */

/** "incomplete": bir adım yarıda kaldı, kayıt duruyor. */
export type DeletionError = DbErrorKind | "incomplete";
type DeletionResult = { error: DeletionError | null };

const OK: DeletionResult = { error: null };
const INCOMPLETE: DeletionResult = { error: "incomplete" };

const LIST_PAGE_SIZE = 100;
const PARALLEL_FOLDERS = 10;
/** İlk tur siler, sonraki tur klasörün boşaldığını doğrular. */
const MAX_ROUNDS = 3;

/** Klasördeki ve alt klasörlerindeki bütün dosyalar; liste sayfa sayfa okunur. */
async function listFiles(folder: string): Promise<string[]> {
  const bucket = createAdminClient().storage.from(PHOTO_BUCKET);
  const files: string[] = [];
  const folders: string[] = [];
  for (let offset = 0; ; offset += LIST_PAGE_SIZE) {
    const { data, error } = await bucket.list(folder, {
      limit: LIST_PAGE_SIZE,
      offset,
    });
    if (error) throw error;
    for (const { id, name } of data) {
      // Klasörün kendi kimliği yoktur.
      (id === null ? folders : files).push(`${folder}/${name}`);
    }
    if (data.length < LIST_PAGE_SIZE) break;
  }
  for (let start = 0; start < folders.length; start += PARALLEL_FOLDERS) {
    const nested = await Promise.all(
      folders.slice(start, start + PARALLEL_FOLDERS).map(listFiles),
    );
    files.push(...nested.flat());
  }
  return files;
}

/**
 * Dosyalar kayıttan değil klasörden bulunur: yarım kalmış yüklemenin kaydı olmayan
 * dosyası da silinir. true: klasörün boş olduğu görüldü.
 */
async function removeFolder(folder: string): Promise<boolean> {
  try {
    for (let round = 0; round < MAX_ROUNDS; round++) {
      const files = await listFiles(folder);
      if (files.length === 0) return true;
      for (let start = 0; start < files.length; start += LIST_PAGE_SIZE) {
        const removed = await removeFiles(
          files.slice(start, start + LIST_PAGE_SIZE),
        );
        if (!removed) return false;
      }
    }
  } catch {
    // Storage'a ulaşılamadı
  }
  return false;
}

/** Klasör yolu kullanıcı kimliği içerir; loga yazılmaz. */
const logFailure = (step: string) => console.error(`[silme] ${step}`);

/**
 * Kayıt silindikten sonra klasöre son kez bakılır: silme sürerken biten bir yükleme
 * dosya bırakmış olabilir. Kayıt artık olmadığı için yeni dosya da eklenemez.
 */
async function sweep(folder: string): Promise<void> {
  if (!(await removeFolder(folder))) logFailure("son temizlik yapılamadı");
}

/**
 * Tamamlanmamış analizleri "siliniyor" yapar. Böylece dosyalar silinirken yeni fotoğraf
 * eklenmez (require_draft_analysis), süren AI işinin sonucu yazılmaz (K-10) ve yarım
 * kalan silme geçmişte görünür. Biten rapor zaten değişmez; o olduğu gibi kalır.
 */
async function markDeleting(
  ownerId: string,
  analysisId?: string,
): Promise<boolean> {
  const update = createAdminClient()
    .from("analyses")
    .update({ status: "failed", error_code: "deleting" })
    .eq("owner_id", ownerId)
    .neq("status", "completed");
  const { error } = await (analysisId ? update.eq("id", analysisId) : update);
  return error === null;
}

/** Raporu, kaydı ve bütün fotoğrafları siler. Analiz çalışıyor olabilir. */
export async function deleteAnalysis(
  ownerId: string,
  id: string,
): Promise<DeletionResult> {
  if (!z.uuid().safeParse(id).success) return { error: "not_found" };
  // Sahiplik: kullanıcının oturumuyla ve RLS altında okunur. Sonraki yazmalar RLS'i
  // atladığı için (K-01) her birinde sahip ayrıca yazılır.
  const client = await createUserClient();
  const owned = await client
    .from("analyses")
    .select("id")
    .eq("id", id)
    .eq("owner_id", ownerId)
    .single();
  if (owned.error) return { error: getDbErrorKind(owned.error.code) };

  if (!(await markDeleting(ownerId, id))) {
    logFailure("analiz işaretlenemedi");
    return INCOMPLETE;
  }
  const folder = `${ownerId}/${id}`;
  if (!(await removeFolder(folder))) {
    logFailure("analizin dosyaları silinemedi");
    return INCOMPLETE;
  }
  const { error } = await createAdminClient()
    .from("analyses")
    .delete()
    .eq("id", id)
    .eq("owner_id", ownerId);
  if (error) {
    logFailure("analiz kaydı silinemedi");
    return INCOMPLETE;
  }
  await sweep(folder);
  return OK;
}

/**
 * Önce motosikletin analizleri, sonra motosiklet (K-13). Bir analiz silinemezse
 * motosiklet kalır. Bu arada yeni analiz açılırsa veritabanı silmeyi reddeder ("in_use").
 */
export async function deleteMotorcycle(
  ownerId: string,
  id: string,
): Promise<DeletionResult> {
  if (!motorcycleIdSchema.safeParse(id).success) return { error: "not_found" };
  const client = await createUserClient();
  const { data: analyses, error: readError } = await client
    .from("analyses")
    .select("id")
    .eq("motorcycle_id", id)
    .eq("owner_id", ownerId);
  if (readError) return { error: getDbErrorKind(readError.code) };
  for (const analysis of analyses) {
    const { error } = await deleteAnalysis(ownerId, analysis.id);
    // "not_found": başka bir sekmede az önce silinmiş.
    if (error && error !== "not_found") return { error };
  }

  const { error } = await client
    .from("motorcycles")
    .delete()
    .eq("id", id)
    .eq("owner_id", ownerId)
    .select("id")
    .single();
  return { error: error ? getDbErrorKind(error.code) : null };
}

/**
 * Hesabı ve bütün verisini siler (K-04). Kimlik ve e-posta oturumdan gelir. Dosyalar
 * silinemezse hesap durur. Kayıtlar, kullanıcıyla birlikte zincirleme silinir.
 */
export async function deleteAccount(
  user: { id: string; email: string },
  password: string,
): Promise<{ error: "wrong_password" | "incomplete" | null }> {
  if (!(await verifyPassword(user, password))) {
    return { error: "wrong_password" };
  }
  if (!(await markDeleting(user.id))) {
    logFailure("hesabın analizleri işaretlenemedi");
    return { error: "incomplete" };
  }
  if (!(await removeFolder(user.id))) {
    logFailure("hesabın dosyaları silinemedi");
    return { error: "incomplete" };
  }
  if (!(await deleteAuthUser(user.id))) return { error: "incomplete" };
  await sweep(user.id);
  return { error: null };
}
