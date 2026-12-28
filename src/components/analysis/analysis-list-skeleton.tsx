import { Skeleton } from "@/components/ui/skeleton";

// Listeyle aynı ölçüler: içerik gelince sayfa kaymaz (CLS).
export const listClass =
  "grid gap-3 md:bg-card md:gap-0 md:rounded-lg md:border";
export const rowClass =
  "bg-card grid gap-x-6 gap-y-3 rounded-lg border p-4 md:grid-cols-12 md:items-center md:rounded-none md:border-x-0 md:border-t-0 md:bg-transparent md:px-6 md:last:border-b-0";
export const thumbnailClass =
  "w-16 shrink-0 aspect-4/3 overflow-hidden rounded-md";

/**
 * Ayrı dosyadadır: loading.tsx listeyi içeri alsaydı listenin tarayıcı kodu sayfaya iki
 * kez inerdi (ölçüldü: yaklaşık 10 KB).
 */
export function AnalysisListSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div role="status">
      <p className="sr-only">Analizler yükleniyor…</p>
      <div className={listClass}>
        {Array.from({ length: rows }, (_, key) => (
          <div key={key} className={rowClass}>
            <div className="flex items-center gap-4 md:col-span-4">
              <Skeleton className={thumbnailClass} />
              <div className="grid gap-2">
                <Skeleton className="h-5 w-36" />
                <Skeleton className="h-4 w-28" />
              </div>
            </div>
            <Skeleton className="h-7 w-32 md:col-span-3" />
            <Skeleton className="h-11 w-40 md:col-span-5 md:justify-self-end" />
          </div>
        ))}
      </div>
    </div>
  );
}
