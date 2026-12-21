import { Circle, CircleCheck, CircleX, ScanSearch } from "lucide-react";
import Link from "next/link";

import { PageHeader } from "@/components/layout/page-header";
import { Button, buttonVariants } from "@/components/ui/button";
import type { AnalysisStatus } from "@/lib/analysis";

type StepState = "done" | "active" | "waiting" | "failed";

const stepIcons = {
  done: <CircleCheck className="text-success size-6" />,
  active: <ScanSearch className="text-info size-6" />,
  waiting: <Circle className="text-input size-6" />,
  failed: <CircleX className="text-danger size-6" />,
};

const stepNotes: Record<StepState, string> = {
  done: "Tamamlandı",
  active: "Sürüyor",
  waiting: "Bekliyor",
  failed: "Tamamlanamadı",
};

const stepStates: Record<AnalysisStatus, [StepState, StepState, StepState]> = {
  pending: ["done", "waiting", "waiting"],
  processing: ["done", "active", "waiting"],
  completed: ["done", "done", "done"],
  failed: ["done", "failed", "waiting"],
};

const stepTitles = [
  "Fotoğraflar alındı",
  "Fotoğraflar inceleniyor",
  "Rapor hazırlanıyor",
];

const headings: Record<AnalysisStatus, { title: string; text: string }> = {
  pending: {
    title: "Analizin sırada",
    text: "Birazdan başlayacak. Bu sayfada beklemen gerekmez.",
  },
  processing: {
    title: "Fotoğrafların inceleniyor",
    text: "Genellikle birkaç dakika sürer. Bu sayfadan ayrılabilirsin; sonuç Analizler sayfasında seni bekler.",
  },
  completed: {
    title: "Raporun hazır",
    text: "Ne görüldüğünü, ne görülemediğini ve neyi kontrol ettireceğini okuyabilirsin.",
  },
  failed: {
    title: "Analiz tamamlanamadı",
    text: "İnceleme servisinden geçerli bir sonuç gelmedi. Fotoğrafların duruyor; yeniden deneyebilirsin.",
  },
};

type StatusScreenProps = {
  motorcycleName: string;
  status: AnalysisStatus;
  /** Yoksa "Tekrar dene" kapalıdır ve nedeni yazılır. */
  retryHref?: string;
  reportHref: string;
};

export function StatusScreen({
  motorcycleName,
  status,
  retryHref,
  reportHref,
}: StatusScreenProps) {
  const { title, text } = headings[status];

  return (
    <div className="max-w-prose">
      <PageHeader key={status} title={title} description={text} />
      <p className="mb-2 font-semibold">{motorcycleName}</p>
      <ol
        aria-live="polite"
        className="bg-card mb-6 divide-y rounded-lg border px-4 md:px-6"
      >
        {stepTitles.map((stepTitle, index) => {
          const state = stepStates[status][index];
          return (
            <li key={stepTitle} className="flex items-center gap-4 py-4">
              <span aria-hidden>{stepIcons[state]}</span>
              <span className="grow font-semibold">{stepTitle}</span>
              <span className="text-muted-foreground text-sm">
                {stepNotes[state]}
              </span>
            </li>
          );
        })}
      </ol>

      {status === "pending" || status === "processing" ? (
        <Link href="/analizler" className={buttonVariants()}>
          Geçmişe git
        </Link>
      ) : null}
      {status === "completed" ? (
        <Link href={reportHref} className={buttonVariants()}>
          Raporu aç
        </Link>
      ) : null}
      {status === "failed" && retryHref ? (
        <Link href={retryHref} className={buttonVariants()}>
          Tekrar dene
        </Link>
      ) : null}
      {status === "failed" && !retryHref ? (
        <div className="grid justify-items-start gap-2">
          <Button disabled aria-describedby="tekrar-notu">
            Tekrar dene
          </Button>
          <p id="tekrar-notu">
            Bugünkü analiz sınırına ulaştın. Yarın yeniden deneyebilirsin.
          </p>
        </div>
      ) : null}
    </div>
  );
}
