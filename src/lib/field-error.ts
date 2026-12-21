export type FieldMessages = {
  valueMissing?: string;
  typeMismatch?: string;
  tooShort?: string;
};

const FALLBACK = "Bu alanı kontrol edip yeniden yaz.";

/** Tarayıcının doğrulama sonucunu bizim Türkçe mesajımıza çevirir. */
export function getFieldError(
  validity: Pick<ValidityState, "valueMissing" | "typeMismatch" | "tooShort">,
  messages: FieldMessages,
): string {
  if (validity.valueMissing) return messages.valueMissing ?? FALLBACK;
  if (validity.typeMismatch) return messages.typeMismatch ?? FALLBACK;
  if (validity.tooShort) return messages.tooShort ?? FALLBACK;
  return FALLBACK;
}
