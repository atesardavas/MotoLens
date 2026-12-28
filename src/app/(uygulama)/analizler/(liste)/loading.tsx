import { AnalysisListSkeleton } from "@/components/analysis/analysis-list-skeleton";
import { PageSkeleton } from "@/components/layout/page-skeleton";

import { pageIntros } from "../../page-intros";

export default function Loading() {
  return (
    <PageSkeleton {...pageIntros.analyses}>
      <AnalysisListSkeleton />
    </PageSkeleton>
  );
}
