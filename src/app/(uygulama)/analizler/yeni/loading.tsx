import { PhotoTips } from "@/components/analysis/photo-tips";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { Skeleton } from "@/components/ui/skeleton";

import { pageIntros } from "../../page-intros";

export default function Loading() {
  return (
    <PageSkeleton {...pageIntros.newAnalysis} hasAction={false}>
      <div className="grid gap-10 md:grid-cols-12">
        <div role="status" className="grid content-start gap-3 md:col-span-7">
          <p className="sr-only">Motosikletlerin yükleniyor…</p>
          <Skeleton className="h-6 w-56" />
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
          <Skeleton className="h-11" />
        </div>
        {/* Sabit bilgi veri istemez; veritabanını beklemeden okunur. */}
        <div className="md:col-span-5">
          <PhotoTips />
        </div>
      </div>
    </PageSkeleton>
  );
}
