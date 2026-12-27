import type { RiskLevel } from "@/lib/analysis";

import { RiskBadge } from "./risk-badge";

const meanings: { level: RiskLevel; text: string }[] = [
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

export function RiskMeanings({ className }: { className: string }) {
  return (
    <dl className={`grid gap-4 ${className}`}>
      {meanings.map(({ level, text }) => (
        <div key={level} className="grid content-start gap-1">
          <dt>
            <RiskBadge level={level} />
          </dt>
          <dd>{text}</dd>
        </div>
      ))}
    </dl>
  );
}

export function RiskLegend() {
  return (
    <section className="grid gap-3">
      <h2 className="flex min-h-11 items-center text-xl">
        Risk etiketleri ne demek?
      </h2>
      <RiskMeanings className="md:grid-cols-2 xl:grid-cols-1" />
    </section>
  );
}
