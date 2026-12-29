import { Info, Maximize2 } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  getEvidenceText,
  type AnalysisReport,
  type Finding,
  type ReportPhoto,
} from "@/lib/analysis";
import { formatDate } from "@/lib/format";

import { FindingRow } from "./finding-row";
import { PhotoPreview } from "./photo-preview";
import { PhotoZoom } from "./photo-zoom";
import { ReportGlossary } from "./report-glossary";
import { RiskBadge } from "./risk-badge";

const photoId = (index: number) => `fotograf-${index + 1}`;
const findingId = (index: number) => `bulgu-${index + 1}`;

type ReportBodyProps = {
  report: AnalysisReport;
  /** `sort_order` sırasında; bulgunun `photoIndex` değeri bu dizideki yerdir. */
  photos: ReportPhoto[];
  newAnalysisHref: string;
  /** Örnek raporda fotoğrafların yerine duran çizimler; büyütülmez. */
  pictures?: ReactNode[];
};

type ReportScreenProps = Omit<ReportBodyProps, "pictures"> & {
  motorcycleName: string;
  date: string;
};

/** AI metinleri yalnızca düz metin olarak yazılır; HTML olarak çalışmaz (T-08). */
export function ReportScreen({
  motorcycleName,
  date,
  report,
  photos,
  newAnalysisHref,
}: ReportScreenProps) {
  return (
    <>
      <PageHeader
        title={`${motorcycleName} raporu`}
        description={
          <p>
            {formatDate(date)} tarihinde {photos.length} fotoğraf incelendi.
          </p>
        }
        action={
          <a href="#kontrol-listesi" className={buttonVariants()}>
            Kontrol listesine git
          </a>
        }
      />
      <ReportBody
        report={report}
        photos={photos}
        newAnalysisHref={newAnalysisHref}
      />
    </>
  );
}

/** Raporun başlığı dışındaki her şeyi; örnek rapor sayfası da bunu kullanır. */
export function ReportBody({
  report,
  photos,
  newAnalysisHref,
  pictures,
}: ReportBodyProps) {
  const { findings, notAssessable, buyerChecklist } = report;
  return (
    <div className="grid gap-10">
      <div className="grid gap-4">
        <Alert
          tone="warning"
          icon={<Info className="size-5" />}
          title="Bu rapor ekspertiz değildir"
        >
          <p>
            Yalnızca yüklediğin fotoğraflarda görülebilenlere dayanır. Mekanik
            güvenlik hakkında sonuç vermez.
          </p>
        </Alert>
        <Summary report={report} newAnalysisHref={newAnalysisHref} />
        <ReportGlossary />
      </div>

      <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
        <section className="grid content-start gap-3 lg:col-span-8">
          <h2 id="bulgular" tabIndex={-1} className="text-xl">
            Fotoğrafta görülenler
          </h2>
          {findings.length > 0 ? (
            // Mobilde ayrı kartlar, geniş ekranda tek formun satırları
            <ul className="md:bg-card grid gap-4 md:gap-0 md:divide-y md:rounded-lg">
              {findings.map((finding, index) => (
                <li
                  key={index}
                  className="max-md:bg-card max-md:overflow-clip max-md:rounded-lg"
                >
                  <FindingRow
                    id={findingId(index)}
                    finding={finding}
                    photo={{
                      href: `#${photoId(finding.photoIndex)}`,
                      previewUrl:
                        photos[finding.photoIndex]?.previewUrl ?? null,
                      picture: pictures?.[finding.photoIndex],
                    }}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <Card tone="unseen">
              <p className="max-w-prose">
                {report.overallRisk === "insufficient_evidence"
                  ? "Fotoğraflarda değerlendirilebilecek bir iz seçilemedi. Neyi kontrol ettireceğin aşağıda yazıyor."
                  : "Görünür bulgu yok. Bu, sorun olmadığı anlamına gelmez; aşağıdaki listeyi yine de kontrol ettir."}
              </p>
            </Card>
          )}
        </section>
        <Photos photos={photos} findings={findings} pictures={pictures} />
      </div>

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-8">
        <section className="grid content-start gap-3">
          <h2 id="degerlendirilemeyenler" tabIndex={-1} className="text-xl">
            Fotoğraftan değerlendirilemeyenler
          </h2>
          <Card tone="unseen">
            <ul className="grid gap-2 wrap-anywhere">
              {notAssessable.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Card>
        </section>

        <section className="grid content-start gap-3">
          <h2 id="kontrol-listesi" tabIndex={-1} className="text-xl">
            Almadan önce kontrol ettir
          </h2>
          <Card>
            <ul className="grid gap-3">
              {buyerChecklist.map((item, index) => (
                <li key={index} className="flex gap-3">
                  {/* Kâğıttaki kutu gibi; ekranda işaretlenmez ve kaydedilmez (A-07). */}
                  <span
                    aria-hidden
                    className="border-input mt-0.5 size-5 shrink-0 rounded-sm border-2"
                  />
                  <span className="min-w-0 wrap-anywhere">{item}</span>
                </li>
              ))}
            </ul>
          </Card>
        </section>
      </div>
    </div>
  );
}

type SummaryProps = { report: AnalysisReport; newAnalysisHref: string };

/** Sonuç koyu zeminde, üstünden bir kez ışık geçer; kanıt yetmediyse zemin boş ve çerçeve kesik çizgilidir. */
function Summary({ report, newAnalysisHref }: SummaryProps) {
  const isInsufficient = report.overallRisk === "insufficient_evidence";
  const quiet = isInsufficient ? "text-muted-foreground" : "text-hero-muted";
  return (
    <section
      aria-labelledby="ozet"
      className={`stage grid gap-6 rounded-lg p-4 md:p-6 lg:grid-cols-12 lg:gap-8 ${
        isInsufficient ? "border-input border-2 border-dashed" : "surface-hero"
      }`}
    >
      {isInsufficient ? null : <div aria-hidden className="light-pass" />}
      <div className="relative grid content-start gap-4 lg:col-span-7">
        <h2 id="ozet" className="text-xl">
          Genel sonuç
        </h2>
        <RiskBadge level={report.overallRisk} size="lg" />
        {isInsufficient ? (
          <p className="max-w-prose font-semibold">
            {report.motorcycleVisible
              ? "Fotoğraflar genel bir sonuç için yetmedi. "
              : "Fotoğraflarda motosiklet veya scooter seçilemedi. "}
            Bu, riskin düşük olduğu anlamına gelmez.
          </p>
        ) : null}
        <p className="max-w-prose text-lg wrap-anywhere">{report.summary}</p>
        {isInsufficient ? (
          <Link
            href={newAnalysisHref}
            className="text-primary inline-flex min-h-11 w-fit items-center underline underline-offset-4"
          >
            Daha net fotoğraflarla yeni analiz başlat
          </Link>
        ) : null}
      </div>

      <div className="relative grid content-start gap-4 lg:col-span-5">
        <dl className="grid gap-1">
          <dt className={`text-sm ${quiet}`}>Kanıt kalitesi</dt>
          <dd className="font-semibold">{getEvidenceText(report)}</dd>
        </dl>
        {/* Düz çizgi görüleni, kesik çizgi görülemeyeni anlatır (UI_UX_NOTES). */}
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-1">
          <CountLink
            href="#bulgular"
            count={report.findings.length}
            label="bulgu fotoğrafta görüldü"
            line="border-solid"
          />
          <CountLink
            href="#degerlendirilemeyenler"
            count={report.notAssessable.length}
            label="konu fotoğraftan değerlendirilemez"
            line="border-dashed"
          />
        </ul>
      </div>
    </section>
  );
}

type CountLinkProps = {
  href: string;
  count: number;
  label: string;
  line: "border-solid" | "border-dashed";
};

function CountLink({ href, count, label, line }: CountLinkProps) {
  return (
    <li className={`border-t-2 border-current pt-1 ${line}`}>
      <a href={href} className="flex min-h-11 items-center gap-3">
        <span className="font-heading text-2xl font-semibold tabular-nums">
          {count}
        </span>{" "}
        <span className="underline underline-offset-4">{label}</span>
      </a>
    </li>
  );
}

type PhotosProps = Pick<ReportBodyProps, "photos" | "pictures"> & {
  findings: Finding[];
};

/**
 * Geniş ekranda bulguların yanındadır. Kaydırırken sabitlenmez: ekrandan uzun
 * sütunda, bulgudan gidilen fotoğraf ekran dışında kalırdı.
 */
function Photos({ photos, findings, pictures }: PhotosProps) {
  return (
    <section className="grid content-start gap-3 lg:col-span-4">
      <h2 className="text-xl">Fotoğraflar</h2>
      <ul className="grid grid-cols-2 gap-3 md:max-lg:grid-cols-3">
        {photos.map(({ id, previewUrl, fullUrl }, index) => {
          const title = `Fotoğraf ${index + 1}`;
          return (
            <li
              key={id}
              id={photoId(index)}
              tabIndex={-1}
              className="bg-card target:outline-primary grid content-start overflow-hidden rounded-lg target:outline-2 target:outline-offset-2"
            >
              {pictures ? (
                <>
                  <span className="surface-hero block aspect-4/3">
                    {pictures[index]}
                  </span>
                  <span className="flex min-h-11 items-center px-3 font-semibold">
                    {title}
                  </span>
                </>
              ) : (
                <PhotoZoom href={fullUrl} title={title}>
                  <span className="bg-muted relative grid aspect-4/3 place-items-center">
                    <PhotoPreview src={previewUrl} alt="" />
                  </span>
                  <span className="flex min-h-11 items-center justify-between gap-2 px-3 font-semibold">
                    <span>
                      {title}
                      <span className="sr-only"> büyüt</span>
                    </span>
                    <Maximize2 aria-hidden className="text-primary size-4" />
                  </span>
                </PhotoZoom>
              )}
              {findings.map((finding, findingIndex) =>
                finding.photoIndex === index ? (
                  <a
                    key={findingIndex}
                    href={`#${findingId(findingIndex)}`}
                    className="text-primary flex min-h-11 items-center border-t focus-visible:-outline-offset-2 px-3 py-1 text-sm underline underline-offset-4 wrap-anywhere"
                  >
                    {finding.location}
                  </a>
                ) : null,
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
