import { Circle, CircleCheck, CircleX, ScanSearch } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { MotorcycleArrival } from "@/components/layout/motorcycle-drawing";
import { PageHeader } from "@/components/layout/page-header";
import { buttonVariants } from "@/components/ui/button";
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
    text: "En çok 5 dakika içinde sonuç veya hata burada yazar. Bu sayfadan ayrılabilirsin; inceleme sürer.",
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
  /** "failed" için neden; yoksa genel açıklama yazılır. */
  errorText?: string;
  /** Durumun eylemi. Verilirse aşağıdaki bağlantının yerine geçer. */
  action?: ReactNode;
};

export function StatusScreen({
  motorcycleName,
  status,
  errorText,
  action,
}: StatusScreenProps) {
  const { title, text } = headings[status];

  return (
    <div className="max-w-prose">
      {status === "failed" ? null : (
        <div className="surface-hero mb-6 overflow-clip rounded-lg pt-4">
          <MotorcycleArrival scanning />
        </div>
      )}
      <PageHeader
        key={status}
        title={title}
        description={<p>{status === "failed" ? (errorText ?? text) : text}</p>}
      />
      <p className="mb-2 font-semibold wrap-anywhere">{motorcycleName}</p>
      <ol
        aria-live="polite"
        className="bg-card mb-6 divide-y rounded-lg px-4 md:px-6"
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

      {action}
      {!action && (status === "pending" || status === "processing") ? (
        <Link href="/analizler" className={buttonVariants()}>
          Geçmişe git
        </Link>
      ) : null}
    </div>
  );
}
