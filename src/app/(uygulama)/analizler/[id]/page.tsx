import { CloudOff, FileX } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PhotoTips } from "@/components/analysis/photo-tips";
import { PhotoUploader } from "@/components/analysis/photo-uploader";
import { ReportScreen } from "@/components/analysis/report-screen";
import { StatusPoller } from "@/components/analysis/status-poller";
import { StatusScreen } from "@/components/analysis/status-screen";
import { MessagePanel } from "@/components/layout/message-panel";
import { PageHeader } from "@/components/layout/page-header";
import { RetryLink } from "@/components/layout/retry-link";
import { ActionForm } from "@/components/ui/action-form";
import { buttonVariants } from "@/components/ui/button";
import { getAnalysisErrorText } from "@/lib/analysis";
import { getMotorcycleName } from "@/lib/motorcycle";
import { getAnalysisProvider } from "@/lib/server/ai/provider";
import {
  getAnalysis,
  type AnalysisDetail,
} from "@/lib/server/analysis-service";
import { requireUser } from "@/lib/server/session";
import {
  mockAnalyses,
  mockInsufficientReport,
  mockPhotos,
  mockReport,
  mockReportWithoutFindings,
} from "@/mocks/data";
import { PrototypeBar } from "@/mocks/prototype-bar";
import { parseScreenState } from "@/mocks/screen-state";

import { startAnalysisAction } from "../actions";

export const metadata: Metadata = { title: "Analiz" };

/**
 * Bu sayfanın server action'ı ve after() ile süren AI işi için üst süre (saniye).
 * İki AI denemesinden uzun, takılma süresinden (STALE_SECONDS) kısa olmalıdır;
 * tests/unit/analysis-limits.test.ts denetler. Next.js sabit bir sayı ister.
 */
export const maxDuration = 180;

const REPORT_STATES = [
  "dolu",
  "bos",
  "yetersiz",
  "hata",
  "devre-disi",
] as const;

const STATUS_STATES = ["yukleniyor", "hata", "basarili", "devre-disi"] as const;

const reportByState = {
  dolu: mockReport,
  bos: mockReportWithoutFindings,
  yetersiz: mockInsufficientReport,
  hata: null,
  "devre-disi": mockReport,
} as const;

// Bu klasörde loading.tsx yoktur: kayıt bulunamazsa gerçek 404 dönebilsin.
export default async function AnalysisPage({
  params,
  searchParams,
}: PageProps<"/analizler/[id]">) {
  const { id } = await params;
  const user = await requireUser(`/analizler/${encodeURIComponent(id)}`);
  const { durum } = await searchParams;
  const analysis = mockAnalyses.find((item) => item.id === id);
  if (!analysis) return <SavedAnalysisPage ownerId={user.id} id={id} />;

  const path = `/analizler/${analysis.id}`;

  if (analysis.status === "completed") {
    const state = parseScreenState(durum, REPORT_STATES);
    const report = reportByState[state];
    return (
      <>
        <PrototypeBar path={path} states={REPORT_STATES} current={state} />
        {report ? (
          <ReportScreen
            motorcycleName={analysis.motorcycleName}
            date={analysis.createdAt}
            report={report}
            photos={
              state === "devre-disi"
                ? mockPhotos.map((photo) => ({ ...photo, previewUrl: null }))
                : mockPhotos
            }
            newAnalysisHref="/analizler/yeni"
          />
        ) : (
          <LoadError path={path} />
        )}
      </>
    );
  }

  const states =
    analysis.status === "failed"
      ? (["hata", "yukleniyor", "basarili", "devre-disi"] as const)
      : STATUS_STATES;
  const state = parseScreenState(durum, states);

  return (
    <>
      <PrototypeBar path={path} states={states} current={state} />
      <StatusScreen
        motorcycleName={analysis.motorcycleName}
        status={
          state === "yukleniyor"
            ? "processing"
            : state === "basarili"
              ? "completed"
              : "failed"
        }
        // Prototipte "Tekrar dene" yalnızca bekleme ekranını gösterir.
        retryHref={
          state === "devre-disi" ? undefined : "/analizler/ornek-bekleyen"
        }
        reportHref="/analizler/ornek-rapor"
      />
    </>
  );
}

function LoadError({ path }: { path: string }) {
  return (
    <>
      <PageHeader title="Analiz" />
      <MessagePanel
        icon={CloudOff}
        title="Analizin yüklenemedi"
        description="Bağlantı kesilmiş olabilir. Kaydın ve fotoğrafların silinmedi; sayfayı yeniden dene."
        action={<RetryLink href={path} />}
      />
    </>
  );
}

/** Gerçek kayıt: taslak, analizin durumu veya rapor. */
async function SavedAnalysisPage({
  ownerId,
  id,
}: {
  ownerId: string;
  id: string;
}) {
  const { data, error } = await getAnalysis(ownerId, id);
  // Olmayan ve başkasına ait kayıt aynı 404'ü verir.
  if (error === "not_found" || error === "forbidden") notFound();
  if (error) {
    return <LoadError path={`/analizler/${encodeURIComponent(id)}`} />;
  }
  if (data.status === "completed") return <SavedReport analysis={data} />;
  if (data.status !== "draft") return <StartedAnalysis analysis={data} />;

  return (
    <>
      <PageHeader
        title="Fotoğraf ekle"
        description={
          <p className="wrap-anywhere">
            {getMotorcycleName(data.motorcycle)} için taslak. Yüklenen
            fotoğraflar kaydedilir; sonra buradan devam edebilirsin.
          </p>
        }
      />
      <div className="grid gap-10 md:grid-cols-12">
        <div className="md:col-span-8">
          <PhotoUploader
            analysisId={data.id}
            initialPhotos={data.photos}
            // Sağlayıcı ayarlı değilse düğme kapalıdır ve nedeni yazılır.
            onStart={
              getAnalysisProvider()
                ? startAnalysisAction.bind(null, data.id)
                : undefined
            }
          />
        </div>
        <div className="md:col-span-4">
          <PhotoTips />
        </div>
      </div>
    </>
  );
}

function SavedReport({ analysis }: { analysis: AnalysisDetail }) {
  const { id, motorcycle, report, photos, completedAt } = analysis;
  const newAnalysisHref = `/analizler/yeni?motosiklet=${motorcycle.id}`;
  if (!report || !completedAt) {
    return (
      <>
        <PageHeader title={`${getMotorcycleName(motorcycle)} raporu`} />
        <MessagePanel
          icon={FileX}
          title="Bu rapor gösterilemiyor"
          description="Kaydedilen sonuç eksik veya bozuk, bu yüzden sana yanlış bilgi vermemek için açmadık. Aynı motosiklet için yeni bir analiz başlatabilirsin."
          action={
            <Link href={newAnalysisHref} className={buttonVariants()}>
              Yeni analiz başlat
            </Link>
          }
        />
      </>
    );
  }
  return (
    <ReportScreen
      motorcycleName={getMotorcycleName(motorcycle)}
      date={completedAt}
      report={report}
      photos={photos.map((photo) => ({
        id: photo.id,
        previewUrl: photo.previewUrl,
        fullUrl: `/api/analyses/${id}/images/${photo.id}`,
      }))}
      newAnalysisHref={newAnalysisHref}
    />
  );
}

function StartedAnalysis({ analysis }: { analysis: AnalysisDetail }) {
  const { id, status, errorCode, motorcycle } = analysis;
  if (status === "draft" || status === "completed") return null;
  return (
    <>
      <StatusScreen
        motorcycleName={getMotorcycleName(motorcycle)}
        status={status}
        errorText={getAnalysisErrorText(errorCode)}
        action={
          status === "failed" ? (
            <ActionForm
              action={startAnalysisAction.bind(null, id)}
              label="Analizi yeniden başlat"
              submitLabel="Tekrar dene"
              pendingLabel="Başlatılıyor…"
            >
              {null}
            </ActionForm>
          ) : undefined
        }
      />
      {status === "pending" || status === "processing" ? (
        <StatusPoller analysisId={id} status={status} />
      ) : null}
    </>
  );
}
