/** Fotoğrafın tarayıcıdaki yolu: küçültme, gönderme, silme. Yalnızca istemcide çalışır. */
import {
  fitWithin,
  isPhotoType,
  PHOTO_MAX_EDGE,
  PHOTO_MAX_SOURCE_BYTES,
  PHOTO_MAX_UPLOAD_BYTES,
  photoErrorMessages,
  UPLOAD_ID_HEADER,
  type AnalysisPhoto,
  type PhotoErrorBody,
  type PhotoErrorCode,
} from "@/lib/photo";

/** Hatanın kullanıcıya gösterilecek kodunu taşır. */
export class PhotoError extends Error {
  constructor(readonly body: PhotoErrorBody) {
    super(body.error);
  }
}

/** Dosya açılmadan önceki kontrol. Güvenlik kontrolü değildir. */
export function checkSource(
  file: Pick<File, "type" | "size">,
): PhotoErrorCode | null {
  if (!isPhotoType(file.type)) return "unsupported_type";
  if (file.size > PHOTO_MAX_SOURCE_BYTES) return "source_too_large";
  return null;
}

// İkincisi, ilk sonuç hâlâ 4 MB'tan büyükse denenir (K-29).
const JPEG_QUALITIES = [0.9, 0.7];

/** Uzun kenarı 2048 piksele indirir ve JPEG yapar. */
export async function shrinkPhoto(file: File): Promise<Blob> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file); // Telefonun yön bilgisini uygular
  } catch {
    throw new PhotoError({ error: "unreadable" });
  }
  const canvas = document.createElement("canvas");
  try {
    const { width, height } = fitWithin(
      bitmap.width,
      bitmap.height,
      PHOTO_MAX_EDGE,
    );
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new PhotoError({ error: "unreadable" });
    // JPEG saydamlık taşımaz; saydam PNG siyah değil beyaz zeminli olur.
    context.fillStyle = "white";
    context.fillRect(0, 0, width, height);
    context.imageSmoothingQuality = "high";
    context.drawImage(bitmap, 0, 0, width, height);
    for (const quality of JPEG_QUALITIES) {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", quality),
      );
      if (!blob) throw new PhotoError({ error: "unreadable" });
      if (blob.size <= PHOTO_MAX_UPLOAD_BYTES) return blob;
    }
    throw new PhotoError({ error: "too_large" });
  } finally {
    // Telefonlarda bellek azdır; büyük görsel hemen bırakılır.
    bitmap.close();
    canvas.width = 0;
  }
}

function toError(body: unknown): PhotoError {
  if (
    typeof body === "object" &&
    body !== null &&
    "error" in body &&
    typeof body.error === "string" &&
    body.error in photoErrorMessages
  ) {
    return new PhotoError(body as PhotoErrorBody);
  }
  return new PhotoError({ error: "server" });
}

const UPLOAD_TIMEOUT_MS = 90_000;

type UploadOptions = {
  uploadId: string;
  signal: AbortSignal;
  onProgress: (percent: number) => void;
  /** Dosya gitti; sunucu işliyor. */
  onSent: () => void;
};

/** fetch yükleme ilerlemesini bildirmediği için XMLHttpRequest kullanılır. */
export function uploadPhoto(
  analysisId: string,
  photo: Blob,
  { uploadId, signal, onProgress, onSent }: UploadOptions,
): Promise<AnalysisPhoto> {
  return new Promise((resolve, reject) => {
    signal.throwIfAborted();
    const request = new XMLHttpRequest();
    const networkError = () => reject(new PhotoError({ error: "network" }));
    request.open("POST", `/api/analyses/${analysisId}/images`);
    request.responseType = "json";
    request.timeout = UPLOAD_TIMEOUT_MS;
    request.setRequestHeader("Content-Type", photo.type);
    request.setRequestHeader(UPLOAD_ID_HEADER, uploadId);
    request.upload.onprogress = ({ loaded, total }) =>
      onProgress(Math.round((loaded / total) * 100));
    request.upload.onload = onSent;
    request.onload = () => {
      if (request.status === 201) resolve(request.response as AnalysisPhoto);
      else reject(toError(request.response));
    };
    request.onerror = networkError;
    request.ontimeout = networkError;
    request.onabort = () => reject(signal.reason);
    signal.addEventListener("abort", () => request.abort(), { once: true });
    request.send(photo);
  });
}

export async function removePhoto(
  analysisId: string,
  photoId: string,
): Promise<void> {
  let response: Response;
  try {
    response = await fetch(`/api/analyses/${analysisId}/images/${photoId}`, {
      method: "DELETE",
    });
  } catch {
    throw new PhotoError({ error: "network" });
  }
  if (response.ok) return;
  const error = toError(await response.json().catch(() => null));
  // Başka sekmede silinmiş olabilir; istenen sonuç zaten bu.
  if (error.body.error !== "not_found") throw error;
}
