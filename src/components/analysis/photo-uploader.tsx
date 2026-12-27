"use client"; // Dosya seçimi, küçültme, ilerleme ve silme tarayıcıda yürür.

import {
  ImageOff,
  ImagePlus,
  ImageUp,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import Image from "next/image";
import { unstable_rethrow, useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type DragEvent,
  type ReactNode,
} from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import type { FormAction, FormState } from "@/lib/form-state";
import {
  getPhotoErrorMessage,
  isRetryable,
  PHOTO_MAX_COUNT,
  PHOTO_TYPES,
  PHOTO_TYPES_LABEL,
  type AnalysisPhoto,
  type PhotoErrorBody,
} from "@/lib/photo";
import {
  checkSource,
  PhotoError,
  removePhoto,
  shrinkPhoto,
  uploadPhoto,
} from "@/lib/photo-client";

/**
 * Sunucunun gönderdiği liste → o listeyle ekranda en son görünen fotoğraflar.
 * Next.js geri ve ileri tuşunda aynı (eski) listeyi önbellekten yeniden verir;
 * burada kaydı olan liste bu yüzden "eski" demektir.
 */
const lastShown = new WeakMap<AnalysisPhoto[], AnalysisPhoto[]>();

/** Yüklenemeyen dosya yer kaplarken "bir fotoğrafı sil" demek yanıltıcı olur. */
const FAILED_TAKES_PLACE =
  "Yüklenemeyen dosya da yer kaplıyor. Yer açmak için onu listeden kaldır.";

/** Aynı anda en fazla 2: telefonda bellek ve bağlantı zorlanmaz. */
const MAX_PARALLEL = 2;

type UploadStatus =
  | { status: "waiting" | "preparing" | "processing" }
  | { status: "sending"; percent: number }
  | { status: "failed"; error: PhotoErrorBody };

type Upload = {
  /** Sunucuya da gider: yeniden denemede aynı fotoğraf iki kez kaydedilmez. */
  key: string;
  file: File;
  /** Küçültülmüş kopyanın yerel adresi; sunucuya gitmeden önizleme sağlar. */
  previewUrl?: string;
} & UploadStatus;

type Rejection = { name: string; reason: string };

type PhotoUploaderProps = {
  analysisId: string;
  initialPhotos: AnalysisPhoto[];
  /** Server action. Yoksa analiz servisi ayarlı değildir ve düğme kapalıdır. */
  onStart?: FormAction;
};

function describe(upload: Upload): string {
  switch (upload.status) {
    case "waiting":
      return "Sırada";
    case "preparing":
      return "Küçültülüyor…";
    case "sending":
      return `Yükleniyor: %${upload.percent}`;
    case "processing":
      return "Kaydediliyor…";
    case "failed":
      return getPhotoErrorMessage(upload.error).title;
  }
}

export function PhotoUploader({
  analysisId,
  initialPhotos,
  onStart,
}: PhotoUploaderProps) {
  const [added, setAdded] = useState<AnalysisPhoto[]>([]);
  const [removedIds, setRemovedIds] = useState<string[]>([]);
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [rejections, setRejections] = useState<Rejection[]>([]);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const queue = useRef<Upload[]>([]);
  const activeCount = useRef(0);
  const controllers = useRef(new Map<string, AbortController>());
  const localUrls = useRef(new Map<string, string>());
  const focused = useRef<HTMLElement>(null);
  const router = useRouter();
  const [startError, setStartError] = useState<FormState["error"]>();
  const [starting, startTransition] = useTransition();
  // Yalnızca geri veya ileri tuşuyla dönülünce doludur.
  const [restored] = useState(() => {
    const shown = lastShown.get(initialPhotos);
    return shown && { from: initialPhotos, shown };
  });

  // Sayfa yenilenince sunucunun listesi geçerlidir; yeni eklenenler üstüne konur.
  const listed =
    restored?.from === initialPhotos ? restored.shown : initialPhotos;
  const photos = [
    ...listed,
    ...added.filter(({ id }) => !listed.some((item) => item.id === id)),
  ]
    .filter(({ id }) => !removedIds.includes(id))
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const freeCount = PHOTO_MAX_COUNT - photos.length - uploads.length;
  const isFull = freeCount <= 0;
  const failedCount = uploads.filter(
    ({ status }) => status === "failed",
  ).length;
  const isUploading = uploads.length > failedCount;
  const startNote = !onStart
    ? "Analiz henüz kullanıma açık değil. Fotoğrafların bu taslakta durur."
    : isUploading
      ? "Yükleme bitince başlatabilirsin."
      : photos.length === 0
        ? "Önce en az bir fotoğraf ekle."
        : failedCount > 0
          ? "Yüklenemeyen fotoğraf analize girmez. Başlattıktan sonra fotoğraflar değiştirilemez."
          : "Başlattıktan sonra fotoğraflar değiştirilemez.";
  const failedTakesPlace = failedCount > 0 && photos.length < PHOTO_MAX_COUNT;

  useEffect(() => {
    lastShown.set(initialPhotos, photos);
  });

  // Dönülen sayfada önce son görünen liste durur, sonra sunucudan yenilenir. Bu,
  // yükleme sırasında yapılmaz: yenileme ağ hatası alırsa Next.js sayfayı baştan açar.
  useEffect(() => {
    if (restored && navigator.onLine) router.refresh();
  }, [restored, router]);

  // Odaktaki düğme veya seçici kapanınca ya da kaybolunca focus başlığa geçer;
  // klavye kullanıcısı yerini yitirmez. Her çizimden sonra bakılır.
  useEffect(() => {
    const element = focused.current;
    if (element && (!element.isConnected || element.matches(":disabled"))) {
      focused.current = null;
      titleRef.current?.focus();
    }
  });

  // Yavaş ağda fotoğraf, bu kod çalışmadan önce seçilmiş olabilir; kaybolmasın.
  useEffect(() => {
    const input = inputRef.current;
    if (input?.files?.length) {
      input.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }, []);

  // Sayfadan çıkınca süren yüklemeler durur, yerel önizlemeler bellekten silinir.
  useEffect(() => {
    const active = controllers.current;
    const urls = localUrls.current;
    return () => {
      for (const controller of active.values()) controller.abort();
      for (const url of urls.values()) URL.revokeObjectURL(url);
      queue.current = [];
    };
  }, []);

  // Silme penceresi kapanınca focus kaybolmasın.
  useEffect(() => {
    if (removedIds.length > 0) titleRef.current?.focus();
  }, [removedIds]);

  function update(key: string, change: UploadStatus & { previewUrl?: string }) {
    setUploads((current) =>
      current.map((item) =>
        item.key === key
          ? {
              key,
              file: item.file,
              previewUrl: item.previewUrl,
              ...change,
            }
          : item,
      ),
    );
  }

  function forget(key: string) {
    const url = localUrls.current.get(key);
    if (url) URL.revokeObjectURL(url);
    localUrls.current.delete(key);
    setUploads((current) => current.filter((item) => item.key !== key));
  }

  async function run({ key, file }: Upload) {
    const controller = new AbortController();
    const { signal } = controller;
    controllers.current.set(key, controller);
    try {
      update(key, { status: "preparing" });
      const blob = await shrinkPhoto(file);
      signal.throwIfAborted();
      if (!localUrls.current.has(key)) {
        localUrls.current.set(key, URL.createObjectURL(blob));
      }
      update(key, {
        status: "sending",
        percent: 0,
        previewUrl: localUrls.current.get(key),
      });
      const photo = await uploadPhoto(analysisId, blob, {
        uploadId: key,
        signal,
        onProgress: (percent) => update(key, { status: "sending", percent }),
        onSent: () => update(key, { status: "processing" }),
      });
      setAdded((current) => [...current, photo]);
      forget(key);
    } catch (cause) {
      if (signal.aborted) return;
      const error =
        cause instanceof PhotoError ? cause.body : { error: "server" as const };
      update(key, { status: "failed", error });
    } finally {
      controllers.current.delete(key);
    }
  }

  function startNext() {
    while (activeCount.current < MAX_PARALLEL) {
      const next = queue.current.shift();
      if (!next) return;
      activeCount.current++;
      void run(next).finally(() => {
        activeCount.current--;
        startNext();
      });
    }
  }

  function addFiles(files: File[]) {
    const accepted: Upload[] = [];
    const rejected: Rejection[] = [];
    for (const file of files) {
      const error =
        checkSource(file) ??
        (accepted.length >= freeCount ? ("too_many" as const) : null);
      if (error) {
        const { title, description } = getPhotoErrorMessage({ error });
        const advice =
          error === "too_many" && failedTakesPlace
            ? FAILED_TAKES_PLACE
            : description;
        rejected.push({ name: file.name, reason: `${title}. ${advice}` });
      } else {
        accepted.push({ key: crypto.randomUUID(), file, status: "waiting" });
      }
    }
    setRejections(rejected);
    setUploads((current) => [...current, ...accepted]);
    queue.current.push(...accepted);
    startNext();
  }

  function cancel(key: string) {
    queue.current = queue.current.filter((item) => item.key !== key);
    controllers.current.get(key)?.abort();
    forget(key);
    titleRef.current?.focus();
  }

  function retry(upload: Upload) {
    update(upload.key, { status: "waiting" });
    queue.current.push(upload);
    startNext();
  }

  async function remove(id: string): Promise<FormState> {
    try {
      await removePhoto(analysisId, id);
    } catch (cause) {
      const body =
        cause instanceof PhotoError ? cause.body : { error: "server" as const };
      return { error: getPhotoErrorMessage(body) };
    }
    setRemovedIds((current) => [...current, id]);
    return {};
  }

  function start(action: FormAction) {
    setStartError(undefined);
    startTransition(async () => {
      try {
        // Başarıda sunucu bu sayfayı durum ekranıyla değiştirir.
        setStartError((await action({}, new FormData())).error);
      } catch (cause) {
        unstable_rethrow(cause);
        setStartError(getPhotoErrorMessage({ error: "network" }));
      }
    });
  }

  function handleDrop(event: DragEvent) {
    event.preventDefault();
    setDragging(false);
    addFiles(Array.from(event.dataTransfer.files));
  }

  const summary = [
    `${photos.length} fotoğraf eklendi.`,
    uploads.length > failedCount
      ? `${uploads.length - failedCount} fotoğraf yükleniyor.`
      : "",
    failedCount > 0 ? `${failedCount} fotoğraf yüklenemedi.` : "",
  ].join(" ");

  return (
    <div
      className="grid gap-6"
      onFocus={(event) => {
        focused.current = event.target;
      }}
      onBlur={(event) => {
        // Pencere değişince de blur olur; o zaman öğe hâlâ odaktadır.
        if (document.activeElement !== event.target) focused.current = null;
      }}
    >
      <Alert
        icon={<ShieldCheck className="size-5" />}
        title="Fotoğrafların nereye gidiyor?"
      >
        <p>
          Diğer kullanıcılar göremez ve konum bilgisi silinir. Analizi
          başlatınca motosikletin bilgileriyle (notun hariç) Google’ın yurt
          dışındaki yapay zekâ servisine gönderilir; Google çalışanları
          inceleyebilir. Plaka, yüz veya adres görünen fotoğraf ekleme; yalnızca
          kendi çektiğin veya izinli fotoğrafları kullan.
        </p>
      </Alert>

      <label
        onDragOver={(event) => {
          event.preventDefault(); // Yoksa tarayıcı dosyayı sekmede açar
          if (!isFull) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`has-focus-visible:outline-ring grid min-h-40 cursor-pointer place-items-center content-center gap-2 rounded-lg border-2 border-dashed p-6 text-center transition-colors has-disabled:cursor-not-allowed has-focus-visible:outline-2 has-focus-visible:outline-offset-2 motion-reduce:transition-none ${
          dragging ? "border-primary bg-info-soft" : "border-input bg-card"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={PHOTO_TYPES.join(",")}
          disabled={isFull}
          aria-describedby="fotograf-kurallari"
          className="sr-only"
          onChange={(event) => {
            addFiles(Array.from(event.currentTarget.files ?? []));
            event.currentTarget.value = ""; // Aynı dosya yeniden seçilebilsin
          }}
        />
        <ImagePlus aria-hidden className="text-primary size-6" />
        <span className="font-semibold">
          {!isFull
            ? "Fotoğraf seç veya çek"
            : failedTakesPlace
              ? "Boş yer kalmadı"
              : "6 fotoğraf sınırına ulaştın"}
        </span>
        <span className={isFull ? undefined : "hidden md:block"}>
          {!isFull
            ? "Dosyaları buraya sürükleyip de bırakabilirsin."
            : failedTakesPlace
              ? FAILED_TAKES_PLACE
              : "Yer açmak için bir fotoğrafı sil."}
        </span>
        <span
          id="fotograf-kurallari"
          className="text-muted-foreground block text-sm"
        >
          {PHOTO_TYPES_LABEL} · dosya başına en fazla 8 MB · en fazla{" "}
          {PHOTO_MAX_COUNT} fotoğraf
        </span>
      </label>

      {rejections.length > 0 ? (
        <Alert
          tone="danger"
          live="alert"
          icon={<TriangleAlert className="size-5" />}
          title={`${rejections.length} dosya eklenmedi`}
        >
          <ul className="grid gap-1">
            {rejections.map(({ name, reason }, index) => (
              <li key={index} className="wrap-anywhere">
                <strong>{name}</strong>: {reason}
              </li>
            ))}
          </ul>
        </Alert>
      ) : null}

      <section className="grid gap-3">
        <h2 ref={titleRef} tabIndex={-1} className="text-xl">
          Fotoğrafların ({photos.length}/{PHOTO_MAX_COUNT})
        </h2>
        <p role="status" className="sr-only">
          {summary}
        </p>
        {photos.length + uploads.length === 0 ? (
          <p className="text-muted-foreground">
            Henüz fotoğraf yok. Yüklediklerin burada görünür.
          </p>
        ) : (
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {photos.map((photo, index) => (
              <PhotoTile
                key={photo.id}
                src={photo.previewUrl}
                alt={`${index + 1}. fotoğraf`}
              >
                <ConfirmDialog
                  triggerLabel={`${index + 1}. fotoğrafı sil`}
                  title={`${index + 1}. fotoğrafı silmek istiyor musun?`}
                  confirmLabel="Fotoğrafı sil"
                  pendingLabel="Siliniyor…"
                  onConfirm={() => remove(photo.id)}
                >
                  <p>Fotoğraf taslaktan kalıcı olarak silinir.</p>
                </ConfirmDialog>
              </PhotoTile>
            ))}
            {uploads.map((upload) => (
              <UploadTile
                key={upload.key}
                upload={upload}
                onCancel={() => cancel(upload.key)}
                onRetry={() => retry(upload)}
              />
            ))}
          </ul>
        )}
      </section>

      <div className="grid justify-items-start gap-2">
        {startError ? (
          <Alert
            tone="danger"
            live="alert"
            icon={<TriangleAlert className="size-5" />}
            title={startError.title}
          >
            <p>{startError.description}</p>
          </Alert>
        ) : null}
        <Button
          disabled={!onStart || isUploading || photos.length === 0}
          pending={starting}
          aria-describedby="baslatma-notu"
          onClick={onStart ? () => start(onStart) : undefined}
        >
          {starting ? "Başlatılıyor…" : "Analizi başlat"}
        </Button>
        <p id="baslatma-notu" className="text-muted-foreground text-sm">
          {startNote}
        </p>
      </div>
    </div>
  );
}

type PhotoTileProps = {
  src: string | null | undefined;
  alt: string;
  failed?: boolean;
  children: ReactNode;
};

/** Bütün durumlar aynı kutuyu kullanır; durum değişince ızgara kaymaz. */
function PhotoTile({ src, alt, failed = false, children }: PhotoTileProps) {
  const [brokenSrc, setBrokenSrc] = useState<string>();
  const EmptyIcon = src === undefined && !failed ? ImageUp : ImageOff;
  return (
    <li
      className={`bg-card grid content-start overflow-hidden rounded-lg border ${failed ? "border-danger" : ""}`}
    >
      <div className="bg-muted relative grid aspect-4/3 place-items-center">
        {src && src !== brokenSrc ? (
          <Image
            src={src}
            alt={alt}
            fill
            // Özel fotoğraf Next.js önbelleğine girmez; dosya zaten küçüktür (K-06).
            unoptimized
            className="object-cover"
            onError={() => setBrokenSrc(src)}
          />
        ) : (
          <span className="text-muted-foreground grid justify-items-center gap-1 p-3 text-center text-sm">
            <EmptyIcon aria-hidden className="size-6" />
            {src === undefined ? alt : "Önizleme açılamadı. Sayfayı yenile."}
          </span>
        )}
      </div>
      <div className="grid gap-2 p-2 md:p-3">{children}</div>
    </li>
  );
}

type UploadTileProps = {
  upload: Upload;
  onCancel: () => void;
  onRetry: () => void;
};

function UploadTile({ upload, onCancel, onRetry }: UploadTileProps) {
  const failed = upload.status === "failed";
  const { name } = upload.file;
  return (
    <PhotoTile
      src={upload.previewUrl}
      alt={failed ? "Yüklenemedi" : "Hazırlanıyor"}
      failed={failed}
    >
      <p className="truncate text-sm">{name}</p>
      <p
        className={`text-sm font-semibold ${failed ? "text-danger" : "text-muted-foreground"}`}
      >
        {describe(upload)}
      </p>
      {upload.status === "failed" ? (
        <p className="text-sm">
          {getPhotoErrorMessage(upload.error).description}
        </p>
      ) : (
        <progress
          aria-label={`${name}: yükleme`}
          max={100}
          // Değer yoksa tarayıcı "sürüyor" gösterir.
          value={upload.status === "sending" ? upload.percent : undefined}
          className="accent-primary h-2 w-full"
        />
      )}
      {upload.status === "failed" && isRetryable(upload.error.error) ? (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Tekrar dene<span className="sr-only">: {name}</span>
        </Button>
      ) : null}
      {/* Dosya sunucuya ulaştıktan sonra iptal edilemez; bitince silinebilir. */}
      <Button
        variant="ghost"
        size="sm"
        disabled={upload.status === "processing"}
        onClick={onCancel}
      >
        {failed ? "Kaldır" : "İptal et"}
        <span className="sr-only">: {name}</span>
      </Button>
    </PhotoTile>
  );
}
