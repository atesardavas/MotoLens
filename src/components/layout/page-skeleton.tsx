import type { ReactNode } from "react";

import { Skeleton } from "@/components/ui/skeleton";

type PageSkeletonProps = {
  title: string;
  description: string;
  hasAction?: boolean;
  children: ReactNode;
};

/**
 * Sayfa geçişinde görünen iskelet; ölçüleri PageHeader ile aynıdır. Metinler gerçektir:
 * iskelet boyanınca React asıl içeriği yaklaşık 300 ms sonra açar, başlık onu beklemez.
 * Başlık burada h1 değildir; asıl sayfa gelirken bir an iki h1 oluşmasın.
 */
export function PageSkeleton({
  title,
  description,
  hasAction = true,
  children,
}: PageSkeletonProps) {
  return (
    <>
      <div className="mb-6 flex flex-col gap-4 md:mb-8 md:flex-row md:items-end md:justify-between">
        <div className="grid gap-2">
          <p className="font-heading text-2xl font-bold tracking-tight text-balance">
            {title}
          </p>
          <p className="text-muted-foreground max-w-prose">{description}</p>
        </div>
        {hasAction ? <Skeleton className="h-11 md:w-48" /> : null}
      </div>
      {children}
    </>
  );
}
