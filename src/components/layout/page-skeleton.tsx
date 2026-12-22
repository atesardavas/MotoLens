import type { ReactNode } from "react";

import { Skeleton } from "@/components/ui/skeleton";

/** Sayfa geçişinde görünen iskelet; şerit, başlık ve buton için yer ayırır. */
export function PageSkeleton({ children }: { children: ReactNode }) {
  return (
    <>
      <Skeleton className="mb-6 h-11 md:mb-8" />
      <div className="mb-6 flex flex-col gap-4 md:mb-8 md:flex-row md:items-end md:justify-between">
        <div className="grid gap-3">
          <Skeleton className="h-9 w-40" />
          <Skeleton className="h-5 w-64" />
        </div>
        <Skeleton className="h-11 md:w-48" />
      </div>
      {children}
    </>
  );
}
