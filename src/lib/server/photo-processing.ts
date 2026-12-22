import "server-only";

import sharp from "sharp";

import {
  isPhotoType,
  PHOTO_MAX_EDGE,
  PHOTO_MAX_UPLOAD_BYTES,
  type PhotoErrorCode,
  type PhotoType,
} from "@/lib/photo";

/** Izgarada gösterilen küçük kopyanın uzun kenarı */
export const PREVIEW_MAX_EDGE = 640;
/** Saklanan bütün dosyalar bu türdedir. */
export const STORED_TYPE = "image/webp";

const TIMEOUT_SECONDS = 10;

export type ProcessedPhoto = { full: Buffer; preview: Buffer };

type Result =
  { data: ProcessedPhoto; error: null } | { data: null; error: PhotoErrorCode };

const fail = (error: PhotoErrorCode): Result => ({ data: null, error });

/** Dosya imzası: türü, adına veya beyanına değil ilk baytlarına bakarak bulur. */
export function detectPhotoType(file: Buffer): PhotoType | null {
  if (file.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) {
    return "image/jpeg";
  }
  if (file.subarray(0, 8).equals(Buffer.from("\x89PNG\r\n\x1a\n", "latin1"))) {
    return "image/png";
  }
  if (
    file.toString("latin1", 0, 4) === "RIFF" &&
    file.toString("latin1", 8, 12) === "WEBP"
  ) {
    return "image/webp";
  }
  return null;
}

/**
 * Dosyayı doğrular ve yeniden kodlar. sharp, istenmedikçe metadata yazmaz; EXIF ve
 * GPS bu yüzden çıktıda yoktur. Yön bilgisi silinmeden önce görsele uygulanır.
 */
export async function processPhoto(
  file: Buffer,
  declaredType: string | null,
): Promise<Result> {
  if (file.byteLength > PHOTO_MAX_UPLOAD_BYTES) return fail("too_large");
  if (!isPhotoType(declaredType) || detectPhotoType(file) !== declaredType) {
    return fail("unsupported_type");
  }
  try {
    // Yalnızca başlık okunur; dev boyutlu görsel belleğe açılmadan reddedilir.
    const { width, height } = await sharp(file, {
      limitInputPixels: false,
    }).metadata();
    if (Math.max(width, height) > PHOTO_MAX_EDGE) {
      return fail("too_many_pixels");
    }

    const image = sharp(file, { limitInputPixels: PHOTO_MAX_EDGE ** 2 })
      .timeout({ seconds: TIMEOUT_SECONDS })
      .autoOrient();
    const [full, preview] = await Promise.all([
      image.clone().webp({ quality: 85 }).toBuffer(),
      image
        .clone()
        .resize({
          width: PREVIEW_MAX_EDGE,
          height: PREVIEW_MAX_EDGE,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality: 70 })
        .toBuffer(),
    ]);
    if (full.byteLength > PHOTO_MAX_UPLOAD_BYTES) return fail("too_large");
    return { data: { full, preview }, error: null };
  } catch {
    // Bozuk veya yarım dosya. Kütüphanenin mesajı kullanıcıya ve loga yazılmaz.
    return fail("unreadable");
  }
}
