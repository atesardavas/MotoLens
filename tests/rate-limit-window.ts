import { setTimeout as wait } from "node:timers/promises";

/** İstek sınırının en kısa dilimi; saatlik ve günlük dilimler de bunun katıdır. */
const WINDOW_SECONDS = 15 * 60;

/**
 * Sayaç sabit dilimlerle çalışır (00, 15, 30, 45. dakikalar). Denemeler iki dilime
 * bölünürse sınır haklı olarak dolmaz ve test yanlışlıkla başarısız olur. Dilimin
 * bitmesine az kaldıysa yeni dilim beklenir; sınırın kendisi değişmez.
 */
export async function waitForFreshWindow(neededSeconds = 30): Promise<void> {
  const elapsed = (Date.now() / 1000) % WINDOW_SECONDS;
  const left = WINDOW_SECONDS - elapsed;
  if (left < neededSeconds) await wait((left + 1) * 1000);
}
