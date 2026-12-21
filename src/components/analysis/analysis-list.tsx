import Link from "next/link";

import type { AnalysisListItem, AnalysisStatus } from "@/lib/analysis";
import { formatDate } from "@/lib/format";
import { Skeleton } from "@/components/ui/skeleton";

import { RiskBadge } from "./risk-badge";
import { StatusBadge } from "./status-badge";

const linkLabels: Record<AnalysisStatus, string> = {
  pending: "Durumu gör",
  processing: "Durumu gör",
  completed: "Raporu aç",
  failed: "Ayrıntıya bak",
};

/** Mobilde alt alta, 768 px'ten itibaren tek satırda okunan liste. */
export function AnalysisList({ items }: { items: AnalysisListItem[] }) {
  return (
    <ul className="bg-card divide-y rounded-lg border">
      {items.map((item) => (
        <li
          key={item.id}
          className="grid gap-x-6 gap-y-2 p-4 md:grid-cols-12 md:items-center md:px-6"
        >
          <div className="md:col-span-5">
            <p className="font-semibold">{item.motorcycleName}</p>
            <p className="text-muted-foreground text-sm">
              <time dateTime={item.createdAt}>
                {formatDate(item.createdAt)}
              </time>
            </p>
          </div>
          <div className="flex flex-wrap gap-2 md:col-span-4">
            <StatusBadge status={item.status} />
            {item.status === "completed" ? (
              <RiskBadge level={item.overallRisk} />
            ) : null}
          </div>
          <Link
            href={`/analizler/${item.id}`}
            className="text-primary inline-flex min-h-11 w-fit items-center font-semibold underline underline-offset-4 md:col-span-3 md:justify-self-end"
          >
            {linkLabels[item.status]}
            <span className="sr-only">: {item.motorcycleName}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function AnalysisListSkeleton() {
  return (
    <div role="status">
      <p className="sr-only">Analizler yükleniyor…</p>
      <div className="bg-card divide-y rounded-lg border">
        {["a", "b", "c"].map((key) => (
          <div
            key={key}
            className="grid gap-x-6 gap-y-3 p-4 md:grid-cols-12 md:items-center md:px-6"
          >
            <div className="grid gap-2 md:col-span-5">
              <Skeleton className="h-5 w-44" />
              <Skeleton className="h-4 w-28" />
            </div>
            <Skeleton className="h-7 w-32 md:col-span-4" />
            <Skeleton className="h-6 w-24 md:col-span-3 md:justify-self-end" />
          </div>
        ))}
      </div>
    </div>
  );
}
