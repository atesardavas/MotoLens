import { PageHeader } from "@/components/layout/page-header";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <>
      <PageHeader
        title="Profil"
        description="Bu bilgileri yalnızca sen görürsün."
      />
      <div role="status" className="max-w-form grid gap-4">
        <p className="sr-only">Profil yükleniyor…</p>
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-11" />
        <Skeleton className="h-11" />
      </div>
    </>
  );
}
