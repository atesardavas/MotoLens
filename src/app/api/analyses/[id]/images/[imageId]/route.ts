import {
  handlePhotoRequest,
  photoError,
  privateJson,
  rateLimitError,
} from "@/lib/server/photo-request";
import { deletePhoto, getOwnDraft } from "@/lib/server/photo-service";
import { limitUserAction } from "@/lib/server/rate-limit";

export async function DELETE(
  _request: Request,
  { params }: RouteContext<"/api/analyses/[id]/images/[imageId]">,
) {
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
