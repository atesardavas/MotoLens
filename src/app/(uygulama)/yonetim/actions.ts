"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { ADMIN_PATH, ADMIN_USERS_PATH } from "@/lib/admin";
import type { FormState, Message } from "@/lib/form-state";
import { parsePageNumber } from "@/lib/page-number";
import {
  requireAdmin,
  setAccountClosed,
  type AccountChangeError,
} from "@/lib/server/admin-service";
import { guardAction, tooManyAttempts } from "@/lib/server/form-action";
import { limitUserAction } from "@/lib/server/rate-limit";

const errorMessages: Record<AccountChangeError, Message> = {
  not_found: {
    title: "Hesap bulunamadı",
    description: "Kullanıcı hesabını silmiş olabilir. Sayfayı yenile.",
  },
  is_admin: {
    title: "Bu hesap değiştirilemez",
    description: "Yönetici hesapları panelden kapatılamaz veya açılamaz.",
  },
  failed: {
    title: "İşlem tamamlanamadı",
    description:
      "Hesabın durumu değişmemiş olabilir. Sayfayı yenileyip yeniden dene.",
  },
};

/** `targetId` ve `page` tarayıcıdan gelir ve değiştirilebilir; yetki burada denetlenir. */
async function changeAccount(
  targetId: string,
  page: number,
  closed: boolean,
): Promise<FormState> {
  return guardAction(new FormData(), [], async () => {
    const admin = await requireAdmin();
    const limit = await limitUserAction("admin-account", admin.id);
    if (!limit.allowed) return tooManyAttempts(limit.retryMinutes);

    const { error } = await setAccountClosed(targetId, closed);
    if (error) return { error: errorMessages[error] };

    revalidatePath(ADMIN_PATH, "layout");
    const query = new URLSearchParams({
      bildirim: closed ? "kapandi" : "acildi",
    });
    const listPage = parsePageNumber(String(page));
    if (listPage > 1) query.set("sayfa", String(listPage));
    redirect(`${ADMIN_USERS_PATH}?${query}`);
  });
}

export async function closeAccountAction(
  targetId: string,
  page: number,
): Promise<FormState> {
  return changeAccount(targetId, page, true);
}

export async function reopenAccountAction(
  targetId: string,
  page: number,
): Promise<FormState> {
  return changeAccount(targetId, page, false);
}
