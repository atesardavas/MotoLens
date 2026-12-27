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
  photo?: { href: string; previewUrl: string | null };
};

/** Kontrol formunun bir satırı: bölge ve kanıt fotoğrafı, görülen, yapılacak. */
export function FindingRow({ finding, id, photo }: FindingRowProps) {
  const photoLabel = `Fotoğraf ${finding.photoIndex + 1}`;

  // Mobilde yalnızca başlık, geniş ekranda bütün metin fotoğrafın yanındadır.
  const body = photo
    ? "col-span-full md:col-span-3 md:col-start-2"
    : "col-span-full";

  return (
    <article
      id={id}
      tabIndex={id ? -1 : undefined}
      className="grid grid-cols-3 gap-4 p-4 wrap-anywhere md:grid-cols-4 md:p-6"
    >
      {photo ? (
        <a
          href={photo.href}
          className="text-primary grid gap-1 self-start text-sm underline underline-offset-4 md:row-span-4"
        >
          <span className="bg-muted relative grid aspect-4/3 place-items-center overflow-hidden rounded-md border">
            <PhotoPreview src={photo.previewUrl} alt="" compact />
          </span>
          {photoLabel}
        </a>
      ) : null}
      <div
        className={`grid content-start gap-1 ${photo ? "col-span-2 md:col-span-3" : body}`}
      >
        <h3 className="font-heading text-xl">{finding.location}</h3>
        <p className="font-semibold">{finding.title}</p>
        {photo ? null : (
          <p className="text-muted-foreground text-sm">{photoLabel}</p>
        )}
      </div>

      <p className={`max-w-prose ${body}`}>{finding.description}</p>

      {/* İki ayrı soru, iki ayrı görünüm: önem rozetle, güven çubukla. */}
      <dl className={`grid gap-3 md:grid-cols-2 ${body}`}>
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
                      ? "bg-primary"
                      : ""
                  }`}
                />
              ))}
            </span>
          </dd>
        </div>
      </dl>

      <p className={`bg-muted rounded-md p-3 ${body}`}>
        <span className="font-semibold">Kontrol et: </span>
        {finding.recommendedCheck}
      </p>
    </article>
  );
}
