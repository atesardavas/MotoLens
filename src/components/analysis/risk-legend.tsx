import { Skeleton } from "@/components/ui/skeleton";
import type { RiskLevel } from "@/lib/analysis";

import { RiskBadge } from "./risk-badge";

export const riskMeanings: { level: RiskLevel; text: string }[] = [
  {
    level: "low",
    text: "Fotoğraflarda ciddi bir iz seçilmedi. Alabilirsin demek değildir.",
  },
  { level: "medium", text: "Almadan önce kontrol ettirmen gereken izler var." },
  {
    level: "high",
    text: "Masraf veya güvenlik sorunu çıkarabilecek izler var.",
  },
  {
    level: "insufficient_evidence",
    text: "Fotoğraflar yetmedi. Risk düşük mü, yüksek mi bilinmiyor.",
  },
];

type RiskMeaningsProps = { className: string; isLoading?: boolean };

export function RiskMeanings({ className, isLoading }: RiskMeaningsProps) {
  return (
    <dl className={`grid gap-4 ${className}`}>
      {riskMeanings.map(({ level, text }) => (
        <div key={level} className="grid content-start gap-1">
          <dt>
            {isLoading ? (
              <Skeleton className="h-7 w-32" />
            ) : (
              <RiskBadge level={level} />
            )}
          </dt>
          <dd>{text}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * isLoading: etiketlerin yerini iskelet tutar. Menü, panelin yükleniyor ekranını önceden
 * indirir; ikonlu etiket orada olsaydı her sayfaya 7 KB kod inerdi (ölçüldü).
 */
export function RiskLegend({ isLoading }: { isLoading?: boolean }) {
  return (
    <section className="grid gap-3">
      <h2 className="flex min-h-11 items-center text-xl">
        Risk etiketleri ne demek?
      </h2>
      <RiskMeanings
        className="md:grid-cols-2 xl:grid-cols-1"
        isLoading={isLoading}
      />
    </section>
  );
}
