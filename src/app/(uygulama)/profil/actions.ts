"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { deletionErrorMessages } from "@/lib/analysis";
import { loginPath } from "@/lib/auth/routes";
import { deleteAccountSchema, profileSchema } from "@/lib/auth/schemas";
import { dbErrorMessages } from "@/lib/db-errors";
import { parseForm, type FormState } from "@/lib/form-state";
import { signOut } from "@/lib/server/auth-service";
import { deleteAccount } from "@/lib/server/deletion-service";
import { guardAction, tooManyAttempts } from "@/lib/server/form-action";
import { updateProfile } from "@/lib/server/profile-service";
import { limitAccountDeletion, limitUserAction } from "@/lib/server/rate-limit";
import { requireUser } from "@/lib/server/session";

export async function updateProfileAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  return guardAction(formData, ["displayName"], async () => {
    // Kimlik formdan değil oturumdan alınır.
    const user = await requireUser("/profil", "action");
    const parsed = parseForm(profileSchema, formData);
    if (!parsed.success) return parsed.state;

    const limit = await limitUserAction("profile", user.id);
    if (!limit.allowed) return tooManyAttempts(limit.retryMinutes);

    const { error } = await updateProfile(user.id, parsed.data);
    if (error === "session_expired") {
      redirect(loginPath("/profil", "oturum-bitti"));
    }
    if (error) return { error: dbErrorMessages[error] };

    revalidatePath("/profil");
    return {
      success: {
        title: "Profil kaydedildi",
        description: parsed.data.displayName
          ? "Yeni adın kullanılmaya başlandı."
          : "Görünen adın kaldırıldı.",
      },
    };
  });
}

/** Yalnızca oturum sahibinin hesabı silinir; formdan kimlik veya e-posta okunmaz. */
export async function deleteAccountAction(
  formData: FormData,
): Promise<FormState> {
  return guardAction(formData, [], async () => {
    const user = await requireUser("/profil", "action");
    const parsed = parseForm(deleteAccountSchema, formData);
    if (!parsed.success) return parsed.state;

    const limit = await limitAccountDeletion(user.id);
    if (!limit.allowed) return tooManyAttempts(limit.retryMinutes);

    const { error } = await deleteAccount(user, parsed.data.password);
    if (error === "wrong_password") {
      return {
        fieldErrors: { password: "Şifre hatalı. Hiçbir şey silinmedi." },
      };
    }
    revalidatePath("/", "layout");
    if (error) return { error: deletionErrorMessages.account };

    await signOut();
    redirect("/?bildirim=hesap-silindi");
  });
}
