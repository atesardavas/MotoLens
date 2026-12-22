"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { loginPath } from "@/lib/auth/routes";
import { dbErrorMessages } from "@/lib/db-errors";
import type { FormState } from "@/lib/form-state";
import { openDraft } from "@/lib/server/analysis-service";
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
