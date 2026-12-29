import { PageSkeleton } from "@/components/layout/page-skeleton";
import { Skeleton } from "@/components/ui/skeleton";

import { accountDeletionIntro, pageIntros } from "../page-intros";

export default function Loading() {
  return (
    <PageSkeleton {...pageIntros.profile} hasAction={false}>
      <div className="grid gap-10 md:grid-cols-2 md:gap-12">
        <div role="status" className="max-w-form grid content-start gap-4">
          <p className="sr-only">Profil yükleniyor…</p>
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-11" />
          <Skeleton className="h-11" />
        </div>
        <div className="grid content-start gap-3">
          <p className="font-heading text-xl font-bold tracking-tight">
            {accountDeletionIntro.title}
          </p>
          <p className="max-w-prose">{accountDeletionIntro.description}</p>
        </div>
      </div>
    </PageSkeleton>
  );
}
