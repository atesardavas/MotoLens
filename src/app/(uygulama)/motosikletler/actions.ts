"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { deletionErrorMessages } from "@/lib/analysis";
import { loginPath } from "@/lib/auth/routes";
import { dbErrorMessages, type DbErrorKind } from "@/lib/db-errors";
import { parseForm, type FormState } from "@/lib/form-state";
import type { MotorcycleField } from "@/lib/motorcycle";
import { motorcycleSchema } from "@/lib/motorcycle-schema";
import { deleteMotorcycle } from "@/lib/server/deletion-service";
import { guardAction, tooManyAttempts } from "@/lib/server/form-action";
import {
  createMotorcycle,
  updateMotorcycle,
} from "@/lib/server/motorcycle-service";
import { limitUserAction } from "@/lib/server/rate-limit";
import { requireUser } from "@/lib/server/session";

const LIST_PATH = "/motosikletler";
const FIELDS = Object.keys(motorcycleSchema.shape) as MotorcycleField[];

const detailPath = (id: string) => `${LIST_PATH}/${encodeURIComponent(id)}`;

function failure(error: DbErrorKind, returnTo: string): FormState {
  if (error === "session_expired") {
    redirect(loginPath(returnTo, "oturum-bitti"));
  }
  return { error: dbErrorMessages[error] };
}

/** Kaydı gösteren sayfalar: liste, ayrıntı ve yeni analizdeki seçim */
function refresh(id: string) {
  revalidatePath(LIST_PATH);
  revalidatePath(detailPath(id));
  revalidatePath("/analizler/yeni");
}

export async function createMotorcycleAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  return guardAction(formData, FIELDS, async () => {
    const returnTo = `${LIST_PATH}/yeni`;
    // Sahip formdan değil oturumdan alınır.
    const user = await requireUser(returnTo, "action");
    const parsed = parseForm(motorcycleSchema, formData);
    if (!parsed.success) return parsed.state;

    const limit = await limitUserAction("motorcycle", user.id);
    if (!limit.allowed) return tooManyAttempts(limit.retryMinutes);

    const { data, error } = await createMotorcycle(user.id, parsed.data);
    if (error) return failure(error, returnTo);

    refresh(data.id);
    redirect(`${detailPath(data.id)}?bildirim=eklendi`);
  });
}

/** `id` tarayıcıdan gelir ve değiştirilebilir; sahiplik serviste ve RLS'te denetlenir. */
export async function updateMotorcycleAction(
  id: string,
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  return guardAction(formData, FIELDS, async () => {
    const returnTo = `${detailPath(String(id))}/duzenle`;
    const user = await requireUser(returnTo, "action");
    const parsed = parseForm(motorcycleSchema, formData);
    if (!parsed.success) return parsed.state;

    const limit = await limitUserAction("motorcycle", user.id);
    if (!limit.allowed) return tooManyAttempts(limit.retryMinutes);

    const { data, error } = await updateMotorcycle(user.id, id, parsed.data);
    if (error) return failure(error, returnTo);

    refresh(data.id);
    redirect(`${detailPath(data.id)}?bildirim=guncellendi`);
  });
}

export async function deleteMotorcycleAction(id: string): Promise<FormState> {
  return guardAction(new FormData(), [], async () => {
    const returnTo = detailPath(String(id));
    const user = await requireUser(returnTo, "action");

    const limit = await limitUserAction("motorcycle", user.id);
    if (!limit.allowed) return tooManyAttempts(limit.retryMinutes);

    const { error } = await deleteMotorcycle(user.id, id);
    if (error && error !== "incomplete") return failure(error, returnTo);

    refresh(id);
    // Analizleri de silinmiş veya silinmeye başlamış olabilir.
    revalidatePath("/panel");
    revalidatePath("/analizler", "layout");
    if (error) return { error: deletionErrorMessages.motorcycle };
    redirect(`${LIST_PATH}?bildirim=silindi`);
  });
}
