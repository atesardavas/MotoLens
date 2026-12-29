import { ChevronRight, CircleCheck, FileX } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { COMPARISON_PATH, type ComparisonCandidate } from "@/lib/comparison";
import { formatDate } from "@/lib/format";

import { listClass, rowClass, thumbnailClass } from "./analysis-list-skeleton";
import { PhotoPreview } from "./photo-preview";
import { RiskBadge } from "./risk-badge";

type ComparisonOptionsProps = {
  items: ComparisonCandidate[];
  /** Birinci seçim yapıldıysa: o motosiklet seçilemez, satırlar ikinciyi seçer. */
  first?: { id: string; motorcycleId: string };
};

/** Seçim bağlantıyla yapılır: JavaScript gerekmez, geri tuşu önceki adıma döner. */
export function ComparisonOptions({ items, first }: ComparisonOptionsProps) {
  return (
    <ul className={`arrive-list ${listClass}`}>
      {items.map((item) => (
        <li key={item.motorcycleId} className={rowClass}>
          <div className="flex w-full min-w-0 items-center gap-4 md:col-span-5">
            <span
              className={`bg-muted relative grid place-items-center ${thumbnailClass}`}
            >
              <PhotoPreview src={item.previewUrl} alt="" compact />
            </span>
            <div className="min-w-0">
              <p className="font-semibold wrap-anywhere">
                {item.motorcycleName}
              </p>
              {item.completedAt ? (
                <p className="text-muted-foreground text-sm">
                  Son rapor:{" "}
                  <time dateTime={item.completedAt}>
                    {formatDate(item.completedAt)}
                  </time>
                </p>
              ) : null}
            </div>
          </div>
          <div className="md:col-span-3">
            {item.overallRisk ? (
              <RiskBadge level={item.overallRisk} />
            ) : (
              <Badge icon={FileX}>Rapor okunamıyor</Badge>
            )}
          </div>
          <div className="flex min-h-11 items-center md:col-span-4 md:justify-end">
            {item.motorcycleId === first?.motorcycleId ? (
              <Badge icon={CircleCheck}>Birinci motosiklet</Badge>
            ) : item.overallRisk === null ? (
              <p className="text-muted-foreground text-sm">
                Karşılaştırılamaz; yeniden analiz et.
              </p>
            ) : (
              <Link
                href={`${COMPARISON_PATH}?${new URLSearchParams(
                  first ? { ilk: first.id, ikinci: item.id } : { ilk: item.id },
                )}`}
                className="text-primary inline-flex min-h-11 items-center gap-1 font-semibold after:absolute after:inset-0"
              >
                {first ? "Bununla karşılaştır" : "Bunu seç"}
                <span className="sr-only">: {item.motorcycleName}</span>
                <ChevronRight aria-hidden className="size-5" />
              </Link>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
