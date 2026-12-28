import { AnalysisListSkeleton } from "@/components/analysis/analysis-list-skeleton";
import { PageSkeleton } from "@/components/layout/page-skeleton";

export default function Loading() {
  return (
    <PageSkeleton>
      <AnalysisListSkeleton />
    </PageSkeleton>
  );
}
