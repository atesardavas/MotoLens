"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";

import { deletionErrorMessages, startErrorMessages } from "@/lib/analysis";
import { loginPath } from "@/lib/auth/routes";
import { dbErrorMessages } from "@/lib/db-errors";
import type { FormState } from "@/lib/form-state";
import { parsePageNumber } from "@/lib/page-number";
import { getAnalysisProvider } from "@/lib/server/ai/provider";
import { runAnalysis } from "@/lib/server/analysis-runner";
import { openDraft, startAnalysis } from "@/lib/server/analysis-service";
import { deleteAnalysis } from "@/lib/server/deletion-service";
import { guardAction, tooManyAttempts } from "@/lib/server/form-action";
import { limitUserAction } from "@/lib/server/rate-limit";
import { requireUser } from "@/lib/server/session";

const NEW_PATH = "/analizler/yeni";

/** Seçilen motosikletin taslağını açar ve fotoğraf ekranına gider. */
export async function openDraftAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  return guardAction(formData, [], async () => {
    const user = await requireUser(NEW_PATH, "action");
    const motorcycleId = z.uuid().safeParse(formData.get("motorcycleId"));
    if (!motorcycleId.success) {
      return {
        error: {
          title: "Motosiklet seçilmedi",
          description: "Devam etmek için listeden bir motosiklet seç.",
        },
      };
    }

    const limit = await limitUserAction("analysis", user.id);
    if (!limit.allowed) return tooManyAttempts(limit.retryMinutes);

    const { data, error } = await openDraft(user.id, motorcycleId.data);
    if (error === "session_expired") {
      redirect(loginPath(NEW_PATH, "oturum-bitti"));
    }
    if (error) return { error: dbErrorMessages[error] };
    redirect(`/analizler/${data.id}`);
  });
}

/**
 * "Analizi başlat" ve "Tekrar dene". Kayıt "pending" olur ve yanıt hemen döner; AI işi
 * yanıttan sonra sürer (K-03).
 */
export async function startAnalysisAction(
  analysisId: string,
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  return guardAction(formData, [], async () => {
    const id = z.uuid().safeParse(analysisId);
    const path = id.success ? `/analizler/${id.data}` : "/analizler";
    const user = await requireUser(path, "action");
    if (!id.success) return { error: dbErrorMessages.not_found };

    const provider = getAnalysisProvider();
    if (!provider) return { error: startErrorMessages.not_configured };

    const limit = await limitUserAction("analysis-attempt", user.id);
    if (!limit.allowed) return tooManyAttempts(limit.retryMinutes);

    const { data, error } = await startAnalysis(user.id, id.data);
    if (error === "session_expired") redirect(loginPath(path, "oturum-bitti"));
    if (error) {
      return {
        error:
          error in startErrorMessages
            ? startErrorMessages[error as keyof typeof startErrorMessages]
            : dbErrorMessages[error as keyof typeof dbErrorMessages],
      };
    }
    after(() =>
      runAnalysis(
        { ownerId: user.id, analysisId: id.data, attempt: data.attempt },
        provider,
      ),
    );
    revalidatePath(path);
    return {};
  });
}

/**
 * Raporu ve fotoğrafları kalıcı olarak siler. `analysisId` ve `page` tarayıcıdan gelir ve
 * değiştirilebilir; sahiplik serviste denetlenir. `page`: silinen satırın liste sayfası.
 */
export async function deleteAnalysisAction(
  analysisId: string,
  page: number,
): Promise<FormState> {
  return guardAction(new FormData(), [], async () => {
    const id = z.uuid().safeParse(analysisId);
    const user = await requireUser("/analizler", "action");
    if (!id.success) return { error: dbErrorMessages.not_found };

    const limit = await limitUserAction("analysis-delete", user.id);
    if (!limit.allowed) return tooManyAttempts(limit.retryMinutes);

    const { error } = await deleteAnalysis(user.id, id.data);
    if (error === "session_expired") {
      redirect(loginPath("/analizler", "oturum-bitti"));
    }
    if (error && error !== "incomplete") {
      return { error: dbErrorMessages[error] };
    }
    // Yarım kalan silme de kaydı değiştirir; liste ve ayrıntı bunu gösterir.
    revalidatePath("/panel");
    revalidatePath("/analizler");
    revalidatePath(`/analizler/${id.data}`);
    if (error) return { error: deletionErrorMessages.analysis };

    const listPage = parsePageNumber(String(page));
    const query = new URLSearchParams({ bildirim: "silindi" });
    if (listPage > 1) query.set("sayfa", String(listPage));
    redirect(`/analizler?${query}`);
  });
}
