import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ReportScreen } from "@/components/analysis/report-screen";
import { StatusScreen } from "@/components/analysis/status-screen";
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
  await requireUser(`/analizler/${encodeURIComponent(id)}`);
  const { durum } = await searchParams;
  const analysis = mockAnalyses.find((item) => item.id === id);
  if (!analysis) notFound();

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
