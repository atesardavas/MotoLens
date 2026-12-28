import { CloudOff, FileX, Trash2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { DeleteAnalysis } from "@/components/analysis/delete-analysis";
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
import {
  DELETING,
  getAnalysisErrorText,
  type AnalysisStatus,
} from "@/lib/analysis";
import { getMotorcycleName } from "@/lib/motorcycle";
import { getAnalysisProvider } from "@/lib/server/ai/provider";
import {
  getAnalysis,
  type AnalysisDetail,
} from "@/lib/server/analysis-service";
import { requireUser } from "@/lib/server/session";

import { startAnalysisAction } from "../actions";

export const metadata: Metadata = { title: "Analiz" };

/**
 * Bu sayfanın server action'ı ve after() ile süren AI işi için üst süre (saniye).
 * İki AI denemesinden uzun, takılma süresinden (STALE_SECONDS) kısa olmalıdır;
 * tests/unit/analysis-limits.test.ts denetler. Next.js sabit bir sayı ister.
 */
export const maxDuration = 180;

// Bu klasörde loading.tsx yoktur: kayıt bulunamazsa gerçek 404 dönebilsin.
/** Taslak, analizin durumu veya rapor. */
export default async function AnalysisPage({
  params,
}: PageProps<"/analizler/[id]">) {
  const { id } = await params;
  const path = `/analizler/${encodeURIComponent(id)}`;
  const user = await requireUser(path);
  const { data, error } = await getAnalysis(user.id, id);
  // Olmayan ve başkasına ait kayıt aynı 404'ü verir.
  if (error === "not_found" || error === "forbidden") notFound();
  if (error) return <LoadError path={path} />;

  return (
    <>
      {data.status === "completed" ? (
        <SavedReport analysis={data} />
      ) : data.status === "draft" ? (
        <Draft analysis={data} />
      ) : (
        <StartedAnalysis analysis={data} status={data.status} />
      )}
      <div className="mt-10">
        <DeleteAnalysis
          id={data.id}
          motorcycleName={getMotorcycleName(data.motorcycle)}
          isDraft={data.status === "draft"}
        />
      </div>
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

function Draft({ analysis: data }: { analysis: AnalysisDetail }) {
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

type StartedAnalysisProps = {
  analysis: AnalysisDetail;
  status: Exclude<AnalysisStatus, "completed">;
};

function StartedAnalysis({ analysis, status }: StartedAnalysisProps) {
  const { id, errorCode, motorcycle } = analysis;
  if (errorCode === DELETING) {
    return (
      <>
        <PageHeader title={`${getMotorcycleName(motorcycle)} analizi`} />
        <MessagePanel
          icon={Trash2}
          title="Silme tamamlanamadı"
          description={getAnalysisErrorText(errorCode)}
        />
      </>
    );
  }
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
