import "server-only";

import {
  PHOTO_MAX_UPLOAD_BYTES,
  type PhotoErrorBody,
  type PhotoErrorCode,
} from "@/lib/photo";

import type { RateLimitResult } from "./rate-limit";
import { getSession, type SessionUser } from "./session";

const statusByError: Record<PhotoErrorCode, number> = {
  unsupported_type: 415,
  source_too_large: 413,
  too_large: 413,
  too_many_pixels: 422,
  unreadable: 422,
  too_many: 409,
  not_draft: 409,
  not_found: 404,
  signed_out: 401,
  rate_limited: 429,
  network: 503,
  server: 500,
};

/** Yanıtlar kişiseldir ve kısa ömürlü bağlantı içerebilir; hiçbir yerde saklanmaz. */
export function privateJson(body: unknown, status = 200): Response {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}

export function photoError(error: PhotoErrorCode, retryMinutes?: number) {
  const body: PhotoErrorBody = { error, retryMinutes };
  return privateJson(body, statusByError[error]);
}

export function rateLimitError(
  limit: Exclude<RateLimitResult, { allowed: true }>,
) {
  return photoError("rate_limited", limit.retryMinutes);
}

/**
 * Oturumu kontrol edip işi çalıştırır; beklenmeyen hatayı kontrollü koda çevirir.
 * Başka site bu adresleri kullanıcının oturumuyla çağıramaz: çerez SameSite=Lax'tır
 * ve "image/*" gövdesi ile DELETE, tarayıcının ön iznini (CORS) ister.
 */
export async function handlePhotoRequest(
  run: (user: SessionUser) => Promise<Response>,
): Promise<Response> {
  try {
    const session = await getSession();
    if (session.status === "unavailable") return photoError("server");
    if (session.status === "none") return photoError("signed_out");
    return await run(session.user);
  } catch (error) {
    console.error("[foto]", error instanceof Error ? error.message : "?");
    return photoError("server");
  }
}

/** Gövdeyi okur; sınır aşılınca kalanını beklemeden null döner. */
export async function readLimitedBody(
  request: Request,
): Promise<Buffer | null> {
  if (Number(request.headers.get("content-length")) > PHOTO_MAX_UPLOAD_BYTES) {
    return null;
  }
  const chunks: Uint8Array[] = [];
  let size = 0;
  // Başlık yanlış veya eksik olabilir; asıl sayım okunan bayttır.
  for await (const chunk of request.body ?? []) {
    size += chunk.byteLength;
    if (size > PHOTO_MAX_UPLOAD_BYTES) return null;
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}
