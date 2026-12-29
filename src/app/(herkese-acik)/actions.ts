"use server";

import { redirect } from "next/navigation";

import { HOME_PATH, safeNextPath } from "@/lib/auth/routes";
import {
  emailSchema,
  loginSchema,
  newPasswordMessages,
  newPasswordSchema,
  signUpSchema,
} from "@/lib/auth/schemas";
import { INVALID_FORM, parseForm, type FormState } from "@/lib/form-state";
import {
  resendConfirmation,
  sendPasswordReset,
  setNewPassword,
  signIn,
  signUp,
} from "@/lib/server/auth-service";
import { isCommonPassword } from "@/lib/server/common-password";
import { guardAction, tooManyAttempts } from "@/lib/server/form-action";
import {
  limitEmail,
  limitLogin,
  limitUserAction,
} from "@/lib/server/rate-limit";
import { requireEmailLinkUser } from "@/lib/server/session";

/** Hesabın var olup olmadığına bakılmadan döner; hesabı ele vermez (T-11). */
const COMMON_PASSWORD: FormState = {
  error: INVALID_FORM,
  fieldErrors: { password: newPasswordMessages.tooCommon },
};

export async function signInAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  return guardAction(formData, ["email"], async () => {
    const parsed = parseForm(loginSchema, formData);
    if (!parsed.success) return parsed.state;

    const limit = await limitLogin(parsed.data.email);
    if (!limit.allowed) return tooManyAttempts(limit.retryMinutes);

    const result = await signIn(parsed.data);
    if (result === "invalid") {
      return {
        error: {
          title: "Giriş yapılamadı",
          description:
            "E-posta veya şifre hatalı. E-postanı doğrulamadıysan aşağıdan yeni bağlantı iste.",
        },
      };
    }
    redirect(safeNextPath(formData.get("next")));
  });
}

export async function signUpAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  return guardAction(formData, ["email"], async () => {
    const parsed = parseForm(signUpSchema, formData);
    if (!parsed.success) return parsed.state;
    if (isCommonPassword(parsed.data.password, parsed.data.email)) {
      return COMMON_PASSWORD;
    }

    const limit = await limitEmail(parsed.data.email);
    if (!limit.allowed) return tooManyAttempts(limit.retryMinutes);

    const result = await signUp(parsed.data);
    if (result === "weak_password") {
      return {
        error: INVALID_FORM,
        fieldErrors: { password: newPasswordMessages.tooShort },
      };
    }
    if (result === "invalid_email") {
      return {
        error: INVALID_FORM,
        fieldErrors: { email: "Bu adres kullanılamıyor. Başka bir adres yaz." },
      };
    }
    redirect("/kayit?durum=gonderildi");
  });
}

export async function resendConfirmationAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  return guardAction(formData, ["email"], async () => {
    const parsed = parseForm(emailSchema, formData);
    if (!parsed.success) return parsed.state;

    const limit = await limitEmail(parsed.data.email);
    if (!limit.allowed) return tooManyAttempts(limit.retryMinutes);

    await resendConfirmation(parsed.data.email);
    redirect("/dogrulama-gonder?durum=gonderildi");
  });
}

export async function requestPasswordResetAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  return guardAction(formData, ["email"], async () => {
    const parsed = parseForm(emailSchema, formData);
    if (!parsed.success) return parsed.state;

    const limit = await limitEmail(parsed.data.email);
    if (!limit.allowed) return tooManyAttempts(limit.retryMinutes);

    await sendPasswordReset(parsed.data.email);
    redirect("/sifremi-unuttum?durum=gonderildi");
  });
}

export async function setNewPasswordAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  return guardAction(formData, [], async () => {
    const user = await requireEmailLinkUser("action");
    const parsed = parseForm(newPasswordSchema, formData);
    if (!parsed.success) return parsed.state;
    if (isCommonPassword(parsed.data.password, user.email)) {
      return COMMON_PASSWORD;
    }

    const limit = await limitUserAction("new-password", user.id);
    if (!limit.allowed) return tooManyAttempts(limit.retryMinutes);

    const result = await setNewPassword(parsed.data.password);
    if (result === "expired") redirect("/sifremi-unuttum?durum=gecersiz");
    if (result !== "ok") {
      return {
        error: INVALID_FORM,
        fieldErrors: {
          password:
            result === "same_password"
              ? "Bu, eski şifrenle aynı. Farklı bir şifre yaz."
              : newPasswordMessages.tooShort,
        },
      };
    }
    redirect(`${HOME_PATH}?bildirim=sifre-yenilendi`);
  });
}
