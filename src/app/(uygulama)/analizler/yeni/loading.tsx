import { PageSkeleton } from "@/components/layout/page-skeleton";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <PageSkeleton>
      <div role="status" className="grid gap-3 md:w-7/12">
        <p className="sr-only">Motosikletlerin yükleniyor…</p>
        <Skeleton className="h-6 w-56" />
        <Skeleton className="h-20" />
        <Skeleton className="h-20" />
        <Skeleton className="h-11" />
      </div>
    </PageSkeleton>
  );
}
