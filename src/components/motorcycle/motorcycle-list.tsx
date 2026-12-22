import Link from "next/link";

import { Skeleton } from "@/components/ui/skeleton";
import { formatKm, formatPrice } from "@/lib/format";
import {
  getMotorcycleName,
  vehicleTypeLabels,
  type MotorcycleSummary,
} from "@/lib/motorcycle";

const rowClass =
  "bg-card grid gap-x-6 gap-y-3 rounded-lg border p-4 md:grid-cols-12 md:items-center md:rounded-none md:border-x-0 md:border-t-0 md:bg-transparent md:px-6 md:last:border-b-0";
const listClass = "grid gap-3 md:bg-card md:gap-0 md:rounded-lg md:border";

function Value({ label, children }: { label: string; children: string }) {
  return (
    <div className="md:text-right">
      <dt className="text-muted-foreground text-sm">{label}</dt>
      <dd className="tabular-nums">{children}</dd>
    </div>
  );
}

/** Mobilde ayrı kartlar, 768 px'ten itibaren sütunları hizalı tek panel. */
export function MotorcycleList({ items }: { items: MotorcycleSummary[] }) {
  return (
    <ul className={listClass}>
      {items.map((item) => (
        <li key={item.id} className={rowClass}>
          <div className="min-w-0 md:col-span-5">
            <Link
              href={`/motosikletler/${item.id}`}
              className="text-primary inline-flex min-h-11 items-center font-semibold wrap-anywhere underline underline-offset-4"
            >
              {getMotorcycleName(item)}
            </Link>
            <p className="text-muted-foreground text-sm">
              {vehicleTypeLabels[item.vehicleType]}
            </p>
          </div>
          <dl className="grid grid-cols-3 gap-x-4 md:col-span-7">
            <Value label="Yıl">{String(item.modelYear)}</Value>
            <Value label="Kilometre">
              {item.mileageKm === null ? "–" : formatKm(item.mileageKm)}
            </Value>
            <Value label="Fiyat">
              {item.askingPrice === null
                ? "–"
                : formatPrice(item.askingPrice, item.currency)}
            </Value>
          </dl>
        </li>
      ))}
    </ul>
  );
}

export function MotorcycleListSkeleton() {
  return (
    <div role="status">
      <p className="sr-only">Motosikletlerin yükleniyor…</p>
      <div className={listClass}>
        {["a", "b", "c"].map((key) => (
          <div key={key} className={rowClass}>
            <div className="grid gap-2 md:col-span-5">
              <Skeleton className="h-9 w-44" />
              <Skeleton className="h-4 w-24" />
            </div>
            <Skeleton className="h-11 md:col-span-7" />
          </div>
        ))}
      </div>
    </div>
  );
}
