import { ChevronRight } from "lucide-react";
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
  /** En yeni kayıt hazır bir raporsa büyük fotoğrafla öne çıkar (panel). */
  featureLatest?: boolean;
};

/** Satırın tamamı dokunma alanıdır (after:inset-0); silme düğmesi onun üstünde durur. */
export function AnalysisList({
  items,
  renderAction,
  featureLatest = false,
}: AnalysisListProps) {
  // Aynı anda tek analiz çalışır (K-33); onun durumu değişince liste yenilenir.
  const active = items.find(
    ({ status }) => status === "pending" || status === "processing",
  );
  return (
    <>
      <ul className={`arrive-list ${listClass}`}>
        {items.map((item, index) =>
          featureLatest && index === 0 && item.status === "completed" ? (
            <FeaturedReport key={item.id} item={item} />
          ) : (
            <li key={item.id} className={rowClass}>
              <div className="flex w-full min-w-0 items-center gap-4 md:col-span-4">
                <span
                  className={`bg-muted relative grid place-items-center ${thumbnailClass}`}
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
                  className="text-primary inline-flex min-h-11 items-center gap-1 font-semibold after:absolute after:inset-0"
                >
                  {linkLabels[item.status]}
                  <span className="sr-only">: {item.motorcycleName}</span>
                  <ChevronRight aria-hidden className="size-5" />
                </Link>
                {renderAction ? (
                  <div className="relative">{renderAction(item)}</div>
                ) : null}
              </div>
            </li>
          ),
        )}
      </ul>
      {active ? (
        <StatusPoller analysisId={active.id} status={active.status} />
      ) : null}
    </>
  );
}

function FeaturedReport({ item }: { item: AnalysisListItem }) {
  return (
    <li className="surface-hero relative mb-4 overflow-clip rounded-lg md:grid md:grid-cols-2">
      <div className="bg-overlay relative grid aspect-video place-items-center overflow-clip">
        <PhotoPreview src={item.previewUrl} alt="" compact eager />
        <div aria-hidden className="light-pass" />
      </div>
      <div className="grid content-center gap-3 p-4 md:p-6">
        <div>
          <p className="font-heading text-xl font-bold wrap-anywhere">
            {item.motorcycleName}
          </p>
          <p className="text-hero-muted text-sm">
            <time dateTime={item.createdAt}>{formatDate(item.createdAt)}</time>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <StatusBadge status={item.status} />
          {item.overallRisk ? <RiskBadge level={item.overallRisk} /> : null}
        </div>
        <Link
          href={`/analizler/${item.id}`}
          className="flex min-h-11 items-center justify-between gap-1 font-bold after:absolute after:inset-0"
        >
          <span>
            {linkLabels[item.status]}
            <span className="sr-only">: {item.motorcycleName}</span>
          </span>
          <ChevronRight aria-hidden className="size-5" />
        </Link>
      </div>
    </li>
  );
}
