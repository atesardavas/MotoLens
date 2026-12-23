import { CloudOff } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PhotoTips } from "@/components/analysis/photo-tips";
import { PhotoUploader } from "@/components/analysis/photo-uploader";
import { ReportScreen } from "@/components/analysis/report-screen";
import { StatusScreen } from "@/components/analysis/status-screen";
import { MessagePanel } from "@/components/layout/message-panel";
import { PageHeader } from "@/components/layout/page-header";
import { RetryLink } from "@/components/layout/retry-link";
import { getMotorcycleName } from "@/lib/motorcycle";
import { getAnalysis } from "@/lib/server/analysis-service";
import { requireUser } from "@/lib/server/session";
import {
  mockAnalyses,
  mockInsufficientReport,
  mockPhotoCount,
  mockReport,
  mockReportWithoutFindings,
} from "@/mocks/data";
import { PrototypeBar } from "@/mocks/prototype-bar";
import { parseScreenState } from "@/mocks/screen-state";

export const metadata: Metadata = { title: "Analiz" };

const REPORT_STATES = [
  "dolu",
  "bos",
  "yetersiz",
  "yukleniyor",
  "hata",
  "devre-disi",
] as const;

const STATUS_STATES = ["yukleniyor", "hata", "basarili", "devre-disi"] as const;

const reportByState = {
  dolu: mockReport,
  bos: mockReportWithoutFindings,
  yetersiz: mockInsufficientReport,
  yukleniyor: null,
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
  if (!analysis) return <DraftPage ownerId={user.id} id={id} />;

  const path = `/analizler/${analysis.id}`;

  if (analysis.status === "completed") {
    const state = parseScreenState(durum, REPORT_STATES);
    return (
      <>
        <PrototypeBar path={path} states={REPORT_STATES} current={state} />
        <ReportScreen
          motorcycleName={analysis.motorcycleName}
          createdAt={analysis.createdAt}
          report={reportByState[state]}
          loadFailed={state === "hata"}
          retryHref={path}
          photoCount={mockPhotoCount}
          photosAvailable={state !== "devre-disi"}
        />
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

/** Gerçek kayıt. Taslak dışındaki durumların gerçek ekranı FAZ-07 ve FAZ-08'dedir. */
async function DraftPage({ ownerId, id }: { ownerId: string; id: string }) {
  const { data, error } = await getAnalysis(ownerId, id);
  // Olmayan ve başkasına ait kayıt aynı 404'ü verir.
  if (error === "not_found" || error === "forbidden") notFound();
  if (error) {
    return (
      <>
        <PageHeader title="Fotoğraf ekle" />
        <MessagePanel
          icon={CloudOff}
          title="Taslağın yüklenemedi"
          description="Bağlantı kesilmiş olabilir. Fotoğrafların silinmedi; sayfayı yeniden dene."
          action={<RetryLink href={`/analizler/${encodeURIComponent(id)}`} />}
        />
      </>
    );
  }
  if (data.status !== "draft") notFound();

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
          <PhotoUploader analysisId={data.id} initialPhotos={data.photos} />
        </div>
        <div className="md:col-span-4">
          <PhotoTips />
        </div>
      </div>
    </>
  );
}
