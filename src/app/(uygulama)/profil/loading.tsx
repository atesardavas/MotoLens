import { Skeleton } from "@/components/ui/skeleton";

// Başlık da iskelettir: asıl sayfa gelirken bir an iki h1 oluşmasın.
export default function Loading() {
  return (
    <div role="status">
      <p className="sr-only">Profil yükleniyor…</p>
      <div className="mb-6 grid gap-3 md:mb-8">
        <Skeleton className="h-9 w-40" />
        <Skeleton className="h-5 w-64" />
      </div>
      <div className="max-w-form grid gap-4">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-11" />
        <Skeleton className="h-11" />
      </div>
    </div>
  );
}
