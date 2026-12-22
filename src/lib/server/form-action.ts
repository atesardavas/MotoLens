import "server-only";

import { unstable_rethrow } from "next/navigation";

import type { FormState } from "@/lib/form-state";
import type { MotorcycleField } from "@/lib/motorcycle";

import { AuthUnavailableError } from "./auth-service";

export function tooManyAttempts(retryMinutes: number): FormState {
  return {
    error: {
      title: "Çok fazla deneme yapıldı",
      description: `Güvenlik için bir süre kapattık. ${retryMinutes} dakika sonra yeniden dene.`,
    },
  };
}

/** Şifre bu listeye asla eklenmez. */
type KeptField = "email" | "displayName" | MotorcycleField;

/**
 * Server action'ı çalıştırır; beklenmeyen hatada (ağ, eksik ayar) kullanıcıya
 * anlaşılır bir mesaj döner. İç ayrıntı ekrana yazılmaz.
 * @param keep Hatada forma geri yazılacak alanlar. Şifre asla eklenmez.
 */
export async function guardAction(
  formData: FormData,
  keep: readonly KeptField[],
  run: () => Promise<FormState>,
): Promise<FormState> {
  let state: FormState;
  try {
    state = await run();
  } catch (error) {
    unstable_rethrow(error); // redirect() bir hata fırlatarak çalışır
    if (!(error instanceof AuthUnavailableError)) {
      console.error("[form]", error instanceof Error ? error.message : "?");
    }
    state = {
      error: {
        title: "İşlem tamamlanamadı",
        description:
          "Sunucuya ulaşılamadı. Bağlantını kontrol edip yeniden dene.",
      },
    };
  }
  const values = Object.fromEntries(
    keep.map((name) => [name, String(formData.get(name) ?? "")]),
  );
  return { ...state, values };
}
