import Link from "next/link";

import type { AnalysisListItem, ListedStatus } from "@/lib/analysis";
import { formatDate } from "@/lib/format";
import { Skeleton } from "@/components/ui/skeleton";

import { DeleteAnalysis } from "./delete-analysis";
import { PhotoPreview } from "./photo-preview";
import { RiskBadge } from "./risk-badge";
import { StatusBadge } from "./status-badge";
import { StatusPoller } from "./status-poller";

const linkLabels: Record<ListedStatus, string> = {
  draft: "Devam et",
  pending: "Durumu gör",
  processing: "Durumu gör",
  completed: "Raporu aç",
  failed: "Neden ve tekrar dene",
  deleting: "Ayrıntıya bak",
};

const listClass = "grid gap-3 md:bg-card md:gap-0 md:rounded-lg md:border";
const rowClass =
  "bg-card grid gap-x-6 gap-y-3 rounded-lg border p-4 md:grid-cols-12 md:items-center md:rounded-none md:border-x-0 md:border-t-0 md:bg-transparent md:px-6 md:last:border-b-0";
const thumbnailClass = "w-20 shrink-0 aspect-4/3 overflow-hidden rounded-md";

type AnalysisListProps = {
  items: AnalysisListItem[];
  /** Verilirse her satırda "Sil" görünür. */
  page?: number;
};

/** Mobilde ayrı kartlar, 768 px'ten itibaren sütunları hizalı tek panel. */
export function AnalysisList({ items, page }: AnalysisListProps) {
  // Aynı anda tek analiz çalışır (K-33); onun durumu değişince liste yenilenir.
  const active = items.find(
    ({ status }) => status === "pending" || status === "processing",
  );
  return (
    <>
      <ul className={listClass}>
        {items.map((item) => (
          <li key={item.id} className={rowClass}>
            <div className="flex min-w-0 items-center gap-4 md:col-span-4">
              <span
                className={`bg-muted relative grid place-items-center border ${thumbnailClass}`}
              >
                <PhotoPreview src={item.previewUrl} alt="" compact />
              </span>
              <div className="min-w-0">
                <p className="font-semibold wrap-anywhere">
                  {item.motorcycleName}
                </p>
                <p className="text-muted-foreground text-sm">
                  <time dateTime={item.createdAt}>
                    {formatDate(item.createdAt)}
                  </time>
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 md:col-span-3">
              <StatusBadge status={item.status} />
              {item.status === "completed" && item.overallRisk ? (
                <RiskBadge level={item.overallRisk} />
              ) : null}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 md:col-span-5 md:justify-end">
              <Link
                href={`/analizler/${item.id}`}
                className="text-primary inline-flex min-h-11 w-fit items-center font-semibold underline underline-offset-4"
              >
                {linkLabels[item.status]}
                <span className="sr-only">: {item.motorcycleName}</span>
              </Link>
              {page ? (
                <DeleteAnalysis
                  id={item.id}
                  motorcycleName={item.motorcycleName}
                  isDraft={item.status === "draft"}
                  listPage={page}
                />
              ) : null}
            </div>
          </li>
        ))}
      </ul>
      {active ? (
        <StatusPoller analysisId={active.id} status={active.status} />
      ) : null}
    </>
  );
}

export function AnalysisListSkeleton() {
  return (
    <div role="status">
      <p className="sr-only">Analizler yükleniyor…</p>
      <div className={listClass}>
        {["a", "b", "c"].map((key) => (
          <div key={key} className={rowClass}>
            <div className="flex items-center gap-4 md:col-span-4">
              <Skeleton className={thumbnailClass} />
              <div className="grid gap-2">
                <Skeleton className="h-5 w-36" />
                <Skeleton className="h-4 w-28" />
              </div>
            </div>
            <Skeleton className="h-7 w-32 md:col-span-3" />
            <Skeleton className="h-11 w-40 md:col-span-5 md:justify-self-end" />
          </div>
        ))}
      </div>
    </div>
  );
}
