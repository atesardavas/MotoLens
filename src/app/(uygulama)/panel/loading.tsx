import { AnalysisListSkeleton } from "@/components/analysis/analysis-list-skeleton";
import { RiskLegend } from "@/components/analysis/risk-legend";
import { GuideLinks } from "@/components/layout/guide-links";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { Skeleton } from "@/components/ui/skeleton";

import { pageIntros } from "../page-intros";

export default function Loading() {
  return (
    <PageSkeleton {...pageIntros.panel}>
      <div className="grid gap-10 xl:grid-cols-12">
        <div className="grid content-start gap-3 xl:col-span-8">
          <Skeleton className="h-11 w-40" />
          {/* Tek satır: telefonda alttaki bilgi de ilk ekranda görünür. */}
          <AnalysisListSkeleton rows={1} />
        </div>
        {/* Sabit bilgi veri istemez; veritabanını beklemeden okunur. */}
        <div className="grid content-start gap-10 xl:col-span-4">
          <RiskLegend isLoading />
          <GuideLinks />
        </div>
      </div>
    </PageSkeleton>
  );
}
