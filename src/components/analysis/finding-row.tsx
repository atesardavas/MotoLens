import {
  confidenceLabels,
  severityLabels,
  type Confidence,
  type Finding,
} from "@/lib/analysis";

const confidenceSteps: Record<Confidence, number> = {
  low: 1,
  medium: 2,
  high: 3,
};

type FindingRowProps = {
  finding: Finding;
  /** Verilirse bulgu ilgili fotoğrafa bağlanır. */
  photoHref?: string;
  photoNote?: string;
};

/** Kontrol formunun bir satırı: solda bölge, ortada görülen, altında yapılacak. */
export function FindingRow({ finding, photoHref, photoNote }: FindingRowProps) {
  const photoLabel = `Fotoğraf ${finding.photoIndex + 1}`;

  return (
    <article className="grid gap-4 p-4 md:grid-cols-12 md:gap-6 md:p-6">
      <div className="md:col-span-4">
        <h3 className="font-heading text-xl">{finding.location}</h3>
        {photoHref ? (
          <a
            href={photoHref}
            className="text-primary inline-flex min-h-11 items-center underline underline-offset-4"
          >
            {photoLabel}
          </a>
        ) : (
          <p className="text-muted-foreground">{photoNote ?? photoLabel}</p>
        )}
      </div>

      <div className="grid gap-4 md:col-span-8">
        <div>
          <p className="font-semibold">{finding.title}</p>
          <p className="max-w-prose">{finding.description}</p>
        </div>

        <dl className="grid gap-3 md:grid-cols-2">
          <div>
            <dt className="text-muted-foreground text-sm">
              Sorun gerçekse ne kadar ciddi?
            </dt>
            <dd className="font-semibold">
              {severityLabels[finding.severity]}
            </dd>
          </div>
          <div>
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

        <p className="bg-muted rounded-md p-3">
          <span className="font-semibold">Kontrol et: </span>
          {finding.recommendedCheck}
        </p>
      </div>
    </article>
  );
}
