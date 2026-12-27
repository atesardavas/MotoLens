import type { NextRequest } from "next/server";

import { getAnalysisState } from "@/lib/server/analysis-service";
import {
  handlePhotoRequest,
  photoError,
  privateJson,
} from "@/lib/server/photo-request";

/**
 * Bekleme ekranının durum sorgusu. Yalnızca durumu döndürür; ücretli iş başlatmaz ve
 * tek satır okur. İstek sınırı bu yüzden yoktur (docs/TEHDIT_MODELI.md, kalan riskler).
 */
export async function GET(
  _request: NextRequest,
  { params }: RouteContext<"/api/analyses/[id]/status">,
) {
  return handlePhotoRequest(async (user) => {
    const { id } = await params;
    const { data, error } = await getAnalysisState(user.id, id);
    if (error === "session_expired") return photoError("signed_out");
    if (error === "not_found" || error === "forbidden") {
      return photoError("not_found");
    }
    if (error) return photoError("server");
    return privateJson({ status: data.status });
  });
}
