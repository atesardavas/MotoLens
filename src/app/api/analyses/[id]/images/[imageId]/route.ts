import {
  handlePhotoRequest,
  photoError,
  privateJson,
  rateLimitError,
} from "@/lib/server/photo-request";
import {
  deletePhoto,
  getFullPhotoUrl,
  getOwnDraft,
} from "@/lib/server/photo-service";
import { limitUserAction } from "@/lib/server/rate-limit";

type Context = RouteContext<"/api/analyses/[id]/images/[imageId]">;

/** Tam boy fotoğraf: kısa ömürlü bağlantıya yönlendirir. */
export async function GET(_request: Request, { params }: Context) {
  return handlePhotoRequest(async (user) => {
    const { id, imageId } = await params;
    const url = await getFullPhotoUrl(user.id, id, imageId);
    if (url.error) return photoError(url.error);
    return new Response(null, {
      status: 302,
      headers: { Location: url.data, "Cache-Control": "private, no-store" },
    });
  });
}

export async function DELETE(_request: Request, { params }: Context) {
  return handlePhotoRequest(async (user) => {
    const { id, imageId } = await params;
    const draft = await getOwnDraft(user.id, id);
    if (draft.error) return photoError(draft.error);

    const limit = await limitUserAction("photo-delete", user.id);
    if (!limit.allowed) return rateLimitError(limit);

    const deleted = await deletePhoto(user.id, id, imageId);
    if (deleted.error) return photoError(deleted.error);
    return privateJson(deleted.data);
  });
}
