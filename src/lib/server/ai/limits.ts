import "server-only";

/**
 * Analiz sınırlarının tek kaynağı (A-19, K-33). Süreler birbirine bağlıdır:
 * AI işinin tamamı < sayfanın maxDuration değeri < takılma süresi.
 */

/** Tek sağlayıcı çağrısı */
export const AI_TIMEOUT_MS = 60_000;
export const AI_MAX_ATTEMPTS = 2;
/** İki deneme arasındaki bekleme */
export const AI_RETRY_DELAY_MS = 2_000;
/** Son durum değişiminden bu kadar sonra iş takılmış sayılır. */
export const STALE_SECONDS = 5 * 60;

/** "Tekrar dene" dahil, kullanıcı başına */
export const DAILY_ANALYSES_PER_USER = 5;
/** Bütün uygulama. A-02 (bütçe) yanıtlanınca yeniden hesaplanır. */
export const DAILY_ANALYSES_TOTAL = 20;

/** İstek başına maliyet sınırı: fotoğraf adedi PHOTO_MAX_COUNT ile ayrıca sınırlıdır. */
export const AI_MAX_OUTPUT_TOKENS = 8_000;
/** Bundan uzun yanıt okunmadan reddedilir. */
export const AI_MAX_OUTPUT_CHARS = 60_000;
