import { redirect, unstable_rethrow } from "next/navigation";
import type { NextRequest } from "next/server";

import { HOME_PATH } from "@/lib/auth/routes";
import { confirmLinkSchema } from "@/lib/auth/schemas";
import { confirmEmailLink } from "@/lib/server/auth-service";
import { limitEmailLink } from "@/lib/server/rate-limit";

/** E-postadaki doğrulama ve şifre sıfırlama bağlantısı. Adresi e-posta şablonu yazar. */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const retryPage =
    searchParams.get("type") === "recovery"
      ? "/sifremi-unuttum"
      : "/dogrulama-gonder";

  const link = confirmLinkSchema.safeParse(Object.fromEntries(searchParams));
  if (!link.success) redirect(`${retryPage}?durum=gecersiz`);

  let result: "ok" | "invalid" | "unavailable";
  try {
    const limit = await limitEmailLink();
    result = limit.allowed ? await confirmEmailLink(link.data) : "unavailable";
  } catch (error) {
    unstable_rethrow(error);
    result = "unavailable";
  }

  if (result === "invalid") redirect(`${retryPage}?durum=gecersiz`);
  // Bağlantı kullanılmadı; kullanıcı e-postadaki bağlantıya yeniden basabilir.
  if (result === "unavailable") redirect(`${retryPage}?durum=ulasilamadi`);
  redirect(link.data.type === "recovery" ? "/sifre-yenile" : HOME_PATH);
}

/** Bazı e-posta programları bağlantıyı önceden yoklar; yoklama, bağlantıyı harcamasın. */
export function HEAD() {
  return new Response(null, { status: 204 });
}
