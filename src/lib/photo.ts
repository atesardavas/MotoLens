import type { Message } from "@/lib/form-state";

/**
 * Fotoğraf sınırlarının tek kaynağı (K-02). Tarayıcıdaki kontrol yalnızca kolaylıktır;
 * asıl kontrol sunucudadır.
 */
export const PHOTO_MAX_COUNT = 6;
/** Kullanıcının seçtiği dosya; yalnızca tarayıcıda bakılır. */
export const PHOTO_MAX_SOURCE_BYTES = 8 * 1024 * 1024;
/** Sunucuya gelen küçültülmüş dosya */
export const PHOTO_MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
export const PHOTO_MAX_EDGE = 2048;
export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const PHOTO_TYPES_LABEL = "JPEG, PNG veya WebP";

export type PhotoType = (typeof PHOTO_TYPES)[number];

export function isPhotoType(value: unknown): value is PhotoType {
  return PHOTO_TYPES.some((type) => type === value);
}

/** Tarayıcının yükleme başına ürettiği UUID; yanıt kaybolursa çift kaydı önler. */
export const UPLOAD_ID_HEADER = "X-Upload-Id";

export type AnalysisPhoto = {
  id: string;
  sortOrder: number;
  /** Kısa ömürlü bağlantı. null: bağlantı üretilemedi. */
  previewUrl: string | null;
};

export type PhotoErrorCode =
  | "unsupported_type"
  | "source_too_large"
  | "too_large"
  | "too_many_pixels"
  | "unreadable"
  | "too_many"
  | "not_draft"
  | "not_found"
  | "signed_out"
  | "rate_limited"
  | "network"
  | "server";

/** Route handler'ın hata yanıtı */
export type PhotoErrorBody = { error: PhotoErrorCode; retryMinutes?: number };

/** Ne oldu + neden + ne yapabilirsin. `title` dosyanın yanında, kısa yazılır. */
export const photoErrorMessages: Record<PhotoErrorCode, Message> = {
  unsupported_type: {
    title: "Bu dosya türü desteklenmiyor",
    description: `${PHOTO_TYPES_LABEL} biçiminde bir fotoğraf seç.`,
  },
  source_too_large: {
    title: "Dosya 8 MB'tan büyük",
    description: "Daha küçük bir fotoğraf seç.",
  },
  too_large: {
    title: "Fotoğraf yeterince küçültülemedi",
    description: "Başka bir fotoğraf seç veya bunu kırpıp yeniden dene.",
  },
  too_many_pixels: {
    title: "Fotoğraf çok büyük",
    description: "Sayfayı yenileyip fotoğrafı yeniden seç.",
  },
  unreadable: {
    title: "Fotoğraf açılamadı",
    description: "Dosya bozuk olabilir. Başka bir fotoğraf seç.",
  },
  too_many: {
    title: `En fazla ${PHOTO_MAX_COUNT} fotoğraf eklenebilir`,
    description: "Yer açmak için önce bir fotoğrafı sil.",
  },
  not_draft: {
    title: "Fotoğraflar artık değiştirilemez",
    description: "Bu analiz başlatılmış. Sayfayı yenile.",
  },
  not_found: {
    title: "Kayıt bulunamadı",
    description: "Silinmiş olabilir. Sayfayı yenile.",
  },
  signed_out: {
    title: "Oturumun kapandı",
    description: "Yeniden giriş yap. Yüklenen fotoğrafların duruyor.",
  },
  rate_limited: {
    title: "Çok fazla işlem yapıldı",
    description: "Bir süre sonra yeniden dene.",
  },
  network: {
    title: "Bağlantı kesildi",
    description: "Bağlantını kontrol edip yeniden dene.",
  },
  server: {
    title: "İşlem tamamlanamadı",
    description: "Sunucuda geçici bir sorun var. Yeniden dene.",
  },
};

export function getPhotoErrorMessage({
  error,
  retryMinutes,
}: PhotoErrorBody): Message {
  const message = photoErrorMessages[error];
  return retryMinutes === undefined
    ? message
    : { ...message, description: `${retryMinutes} dakika sonra yeniden dene.` };
}

/** Aynı dosyayla yeniden denemenin anlamlı olduğu hatalar */
export function isRetryable(error: PhotoErrorCode): boolean {
  return ["network", "server", "rate_limited", "too_many"].includes(error);
}

/** Uzun kenarı sınıra indirir; küçük fotoğrafı büyütmez. */
export function fitWithin(
  width: number,
  height: number,
  maxEdge: number,
): { width: number; height: number } {
  const scale = Math.min(1, maxEdge / Math.max(width, height));
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}
