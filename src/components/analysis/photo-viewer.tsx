"use client"; // Tarayıcının kendi <dialog> öğesi; yalnızca istenince iner.

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";

import { Button } from "@/components/ui/button";

type PhotoViewerProps = { src: string; title: string; onClose: () => void };

/** Tam boy fotoğraf. Esc, focus tuzağı ve focus'un geri dönmesi <dialog>'dan gelir. */
export function PhotoViewer({ src, title, onClose }: PhotoViewerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [status, setStatus] = useState<"loading" | "ready" | "failed">(
    "loading",
  );

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      className="bg-card text-card-foreground shadow-overlay backdrop:bg-overlay/60 m-auto w-11/12 max-w-page rounded-lg p-4"
    >
      <div className="grid gap-4">
        <div className="flex items-center justify-between gap-4">
          <h2 id={titleId} className="text-xl">
            {title}
          </h2>
          <Button
            variant="secondary"
            onClick={() => dialogRef.current?.close()}
          >
            Kapat
          </Button>
        </div>
        <div className="bg-muted relative grid h-96 place-items-center rounded-md md:h-160">
          {status === "failed" ? null : (
            <Image
              src={src}
              alt={title}
              fill
              unoptimized
              loading="eager"
              className="object-contain"
              onLoad={() => setStatus("ready")}
              onError={() => setStatus("failed")}
            />
          )}
          <p role="status" className="p-4 text-center">
            {status === "loading" ? "Fotoğraf açılıyor…" : null}
            {status === "failed"
              ? "Fotoğraf açılamadı. Bağlantın kesilmiş olabilir; pencereyi kapatıp yeniden dene."
              : null}
          </p>
        </div>
      </div>
    </dialog>
  );
}
