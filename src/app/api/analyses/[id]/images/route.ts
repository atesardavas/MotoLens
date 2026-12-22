import { z } from "zod";

import { PHOTO_MAX_COUNT, UPLOAD_ID_HEADER } from "@/lib/photo";
import { processPhoto } from "@/lib/server/photo-processing";
import {
  handlePhotoRequest,
  photoError,
  privateJson,
  rateLimitError,
  readLimitedBody,
} from "@/lib/server/photo-request";
import { getOwnDraft, savePhoto, toPhoto } from "@/lib/server/photo-service";
import { limitPhotoUpload } from "@/lib/server/rate-limit";

/** Tek fotoğraf alır: gövde dosyanın kendisidir, dosya adı gönderilmez (K-02). */
export async function POST(
  request: Request,
  { params }: RouteContext<"/api/analyses/[id]/images">,
) {
  return handlePhotoRequest(async (user) => {
    const { id } = await params;
    // Pahalı işlerden (okuma, yeniden kodlama) önce sahiplik, durum ve adet.
    const draft = await getOwnDraft(user.id, id);
    if (draft.error) return photoError(draft.error);
    const uploadId = z.uuid().safeParse(request.headers.get(UPLOAD_ID_HEADER));
    // Önceki denemenin yanıtı yolda kaybolmuş; fotoğraf zaten kayıtlı.
    const saved = draft.data.images.find(({ id }) => id === uploadId.data);
    if (saved) return privateJson(await toPhoto(saved), 201);
    if (draft.data.images.length >= PHOTO_MAX_COUNT) {
      return photoError("too_many");
    }

    const limit = await limitPhotoUpload(user.id);
    if (!limit.allowed) return rateLimitError(limit);

    const file = await readLimitedBody(request);
    if (!file) return photoError("too_large");
    const processed = await processPhoto(
      file,
      request.headers.get("content-type"),
    );
    if (processed.error) return photoError(processed.error);

    const added = await savePhoto(user.id, id, processed.data, {
      id: uploadId.data,
      signal: request.signal,
    });
    if (added.error) return photoError(added.error);
    return privateJson(added.data, 201);
  });
}
