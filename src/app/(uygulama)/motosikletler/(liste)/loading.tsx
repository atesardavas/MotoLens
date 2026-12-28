import { PageSkeleton } from "@/components/layout/page-skeleton";
import { MotorcycleListSkeleton } from "@/components/motorcycle/motorcycle-list";

import { pageIntros } from "../../page-intros";

export default function Loading() {
  return (
    <PageSkeleton {...pageIntros.motorcycles}>
      <MotorcycleListSkeleton />
    </PageSkeleton>
  );
}
