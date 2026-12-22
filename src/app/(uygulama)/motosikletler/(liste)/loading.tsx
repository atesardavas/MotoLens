import { MotorcycleListSkeleton } from "@/components/motorcycle/motorcycle-list";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <>
      <div className="mb-6 flex flex-col gap-4 md:mb-8 md:flex-row md:items-end md:justify-between">
        <div className="grid gap-3">
          <Skeleton className="h-9 w-48" />
          <Skeleton className="h-5 w-64" />
        </div>
        <Skeleton className="h-11 md:w-40" />
      </div>
      <MotorcycleListSkeleton />
    </>
  );
}
