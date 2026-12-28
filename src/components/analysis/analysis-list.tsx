import Link from "next/link";
import type { ReactNode } from "react";

import type { AnalysisListItem, ListedStatus } from "@/lib/analysis";
import { formatDate } from "@/lib/format";

import { listClass, rowClass, thumbnailClass } from "./analysis-list-skeleton";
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

type AnalysisListProps = {
  items: AnalysisListItem[];
  /** Satırın ek eylemi (silme). Bileşeni sayfa verir; kullanmayan sayfaya kodu inmez. */
  renderAction?: (item: AnalysisListItem) => ReactNode;
};

/** Mobilde ayrı kartlar, 768 px'ten itibaren sütunları hizalı tek panel. */
export function AnalysisList({ items, renderAction }: AnalysisListProps) {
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
              {renderAction?.(item)}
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
