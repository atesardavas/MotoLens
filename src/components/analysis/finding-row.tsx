import type { ReactNode } from "react";

import {
  confidenceLabels,
  type Confidence,
  type Finding,
} from "@/lib/analysis";

import { PhotoPreview } from "./photo-preview";
import { SeverityBadge } from "./risk-badge";

const confidenceSteps: Record<Confidence, number> = {
  low: 1,
  medium: 2,
  high: 3,
};

type FindingRowProps = {
  finding: Finding;
  /** Fotoğraftan bulguya dönen bağlantının hedefi */
  id?: string;
  /** Verilirse bulgu ilgili fotoğrafa bağlanır. */
  photo?: {
    href: string;
    previewUrl: string | null;
    /** Örnek raporda fotoğrafın yerine duran çizim */
    picture?: ReactNode;
  };
};

/** Kontrol formunun bir satırı: bölge ve kanıt fotoğrafı, görülen, yapılacak. */
export function FindingRow({ finding, id, photo }: FindingRowProps) {
  const photoLabel = `Fotoğraf ${finding.photoIndex + 1}`;

  return (
    <article
      id={id}
      tabIndex={id ? -1 : undefined}
      className={`wrap-anywhere ${photo ? "md:grid md:grid-cols-4 md:gap-6 md:p-6" : ""}`}
    >
      {photo ? (
        <a
          href={photo.href}
          className="text-primary focus-over block self-start text-sm"
        >
          <span
            className={`relative grid aspect-2/1 place-items-center overflow-clip md:aspect-4/3 md:rounded-md ${photo.picture ? "bg-hero" : "bg-muted"}`}
          >
            {photo.picture ?? (
              <PhotoPreview src={photo.previewUrl} alt="" compact />
            )}
            <span aria-hidden className="light-pass light-pass-scroll" />
          </span>
          <span className="flex min-h-11 items-center px-4 underline underline-offset-4 md:px-2">
            {photoLabel}
          </span>
        </a>
      ) : null}
      <div
        className={`grid content-start gap-4 ${photo ? "px-4 pb-4 md:col-span-3 md:p-0" : "p-4 md:p-6"}`}
      >
        <div className="grid gap-1">
          <h3 className="font-heading text-xl font-bold tracking-tight">
            {finding.location}
          </h3>
          <p className="font-semibold">{finding.title}</p>
          {photo ? null : (
            <p className="text-muted-foreground text-sm">{photoLabel}</p>
          )}
        </div>

        <p className="max-w-prose">{finding.description}</p>

        {/* İki ayrı soru, iki ayrı görünüm: önem rozetle, güven çubukla. */}
        <dl className="grid gap-3 md:grid-cols-2">
          <div className="grid content-start gap-1">
            <dt className="text-muted-foreground text-sm">
              Sorun gerçekse ne kadar ciddi?
            </dt>
            <dd>
              <SeverityBadge severity={finding.severity} />
            </dd>
          </div>
          <div className="grid content-start gap-1">
            <dt className="text-muted-foreground text-sm">
              Fotoğraftan ne kadar emin?
            </dt>
            <dd className="flex items-center gap-2 font-semibold">
              {confidenceLabels[finding.confidence]}
              <span aria-hidden className="flex gap-1">
                {[1, 2, 3].map((step) => (
                  <span
                    key={step}
                    className={`border-primary h-2 w-5 rounded-sm border ${
                      step <= confidenceSteps[finding.confidence]
                        ? "bg-primary fill-in"
                        : ""
                    }`}
                  />
                ))}
              </span>
            </dd>
          </div>
        </dl>

        <p className="bg-muted rounded-md p-3">
          <span className="font-semibold">Kontrol et: </span>
          {finding.recommendedCheck}
        </p>
      </div>
    </article>
  );
}
