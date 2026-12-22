import { CloudOff, Image as ImageIcon, ImageOff, Info } from "lucide-react";
import Link from "next/link";

import { MessagePanel } from "@/components/layout/message-panel";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { evidenceLabels, type AnalysisReport } from "@/lib/analysis";
import { formatDate } from "@/lib/format";

import { FindingRow } from "./finding-row";
import { RiskBadge } from "./risk-badge";

type ReportScreenProps = {
  motorcycleName: string;
  createdAt: string;
  /** null: yükleniyor veya yüklenemedi */
  report: AnalysisReport | null;
  loadFailed: boolean;
  retryHref: string;
  photoCount: number;
  photosAvailable: boolean;
};

export function ReportScreen({
  motorcycleName,
  createdAt,
  report,
  loadFailed,
  retryHref,
  photoCount,
  photosAvailable,
}: ReportScreenProps) {
  return (
    <>
      <PageHeader
        title={motorcycleName}
        description={<p>{formatDate(createdAt)} tarihli rapor</p>}
        action={
          report ? (
            <a href="#kontrol-listesi" className={buttonVariants()}>
              Kontrol listesine git
            </a>
          ) : null
        }
      />
      {loadFailed ? (
        <MessagePanel
          icon={CloudOff}
          title="Rapor yüklenemedi"
          description="Bağlantı kesilmiş olabilir. Raporun silinmedi; sayfayı yeniden dene."
          action={
            <Link href={retryHref} className={buttonVariants()}>
              Tekrar dene
            </Link>
          }
        />
      ) : null}
      {!loadFailed && !report ? <ReportSkeleton /> : null}
      {report ? (
        <ReportBody
          report={report}
          photoCount={photoCount}
          photosAvailable={photosAvailable}
        />
      ) : null}
    </>
  );
}

type ReportBodyProps = {
  report: AnalysisReport;
  photoCount: number;
  photosAvailable: boolean;
};

function ReportBody({ report, photoCount, photosAvailable }: ReportBodyProps) {
  return (
    <div className="grid gap-10">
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

      <Card
        aria-labelledby="ozet"
        className="grid gap-6 md:grid-cols-12 md:gap-8"
      >
        <div className="grid content-start gap-2 md:col-span-7">
          <h2 id="ozet" className="text-xl">
            Özet
          </h2>
          <p className="max-w-prose text-lg">{report.summary}</p>
        </div>
        <dl className="grid content-start gap-4 md:col-span-5 md:border-l md:pl-8">
          <div className="grid gap-1">
            <dt className="text-muted-foreground text-sm">
              Genel risk, yalnızca fotoğrafta görünenlere göre
            </dt>
            <dd>
              <RiskBadge level={report.overallRisk} />
            </dd>
          </div>
          <div className="grid gap-1">
            <dt className="text-muted-foreground text-sm">Kanıt kalitesi</dt>
            <dd className="font-semibold">
              {evidenceLabels[report.evidenceQuality]}
            </dd>
          </div>
        </dl>
      </Card>

      <section className="grid gap-3">
        <h2 className="text-xl">Fotoğrafta görülenler</h2>
        {report.findings.length > 0 ? (
          <div className="bg-card divide-y rounded-lg border">
            {report.findings.map((finding) => (
              <FindingRow
                key={`${finding.location}-${finding.title}`}
                finding={finding}
                photoHref={
                  photosAvailable
                    ? `#fotograf-${finding.photoIndex + 1}`
                    : undefined
                }
              />
            ))}
          </div>
        ) : (
          <Card tone="unseen">
            <p className="max-w-prose">
              {report.overallRisk === "insufficient_evidence"
                ? "Fotoğraflar değerlendirmeye yetmedi. Bu, riskin düşük olduğu anlamına gelmez. Daha net fotoğraflarla yeni bir analiz başlatabilirsin."
                : "Görünür bulgu yok. Bu, sorun olmadığı anlamına gelmez; aşağıdaki listeyi yine de kontrol ettir."}
            </p>
          </Card>
        )}
      </section>

      <div className="grid gap-10 xl:grid-cols-2 xl:gap-8">
        <section className="grid content-start gap-3">
          <h2 className="text-xl">Fotoğraftan değerlendirilemeyenler</h2>
          <Card tone="unseen">
            <ul className="grid gap-2">
              {report.notAssessable.map((item) => (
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
              {report.buyerChecklist.map((item) => (
                <li key={item} className="flex gap-3">
                  {/* Elle işaretlenen form kutusu; ekranda kayıt yapmaz (A-07). */}
                  <span
                    aria-hidden
                    className="border-input mt-0.5 size-5 shrink-0 rounded-sm border-2"
                  />
                  {item}
                </li>
              ))}
            </ul>
          </Card>
        </section>
      </div>

      <section className="grid gap-3">
        <h2 className="text-xl">Fotoğraflar</h2>
        {photosAvailable ? null : (
          <p>
            Fotoğraflar şu an açılamıyor; bağlantının süresi dolmuş olabilir.
            Sayfayı yenile.
          </p>
        )}
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {Array.from({ length: photoCount }, (_, index) => (
            <li
              key={index}
              id={`fotograf-${index + 1}`}
              tabIndex={-1}
              className="bg-muted text-muted-foreground target:border-primary target:text-foreground flex aspect-4/3 flex-col items-center justify-center gap-1 rounded-md border target:border-2"
            >
              {photosAvailable ? (
                <ImageIcon aria-hidden className="size-6" />
              ) : (
                <ImageOff aria-hidden className="size-6" />
              )}
              Fotoğraf {index + 1}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function ReportSkeleton() {
  return (
    <div role="status" className="grid gap-10">
      <p className="sr-only">Rapor yükleniyor…</p>
      <Skeleton className="h-24" />
      <Skeleton className="h-40" />
      <div className="grid gap-3">
        <Skeleton className="h-7 w-56" />
        <Skeleton className="h-52" />
        <Skeleton className="h-52" />
      </div>
    </div>
  );
}
