import { Info, Scale } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { Alert } from "@/components/ui/alert";
import {
  confidenceLabels,
  getEvidenceText,
  type Finding,
} from "@/lib/analysis";
import {
  getComparisonLimits,
  splitTopics,
  type ComparedAnalysis,
  type ComparedPair,
} from "@/lib/comparison";
import { formatDate, formatKm, formatPrice } from "@/lib/format";
import { getMotorcycleName, vehicleTypeLabels } from "@/lib/motorcycle";

import { PhotoPreview } from "./photo-preview";
import { RiskBadge, SeverityBadge } from "./risk-badge";

const cellClass =
  "w-1/2 not-first:border-l p-3 align-top wrap-anywhere md:px-6";
const UNKNOWN = <span className="text-muted-foreground">Bilinmiyor</span>;

/** AI ve kullanıcı metinleri yalnızca düz metin olarak yazılır (T-08). */
export function ComparisonTable({ pair }: { pair: ComparedPair }) {
  const limits = getComparisonLimits(pair);
  const topics = splitTopics(pair);
  return (
    <div className="grid gap-6">
      <div className="grid gap-4">
        <Alert
          tone="warning"
          icon={<Info className="size-5" />}
          title="Bu karşılaştırma ekspertiz değildir"
        >
          <p>
            Yalnızca fotoğraflarda görülebilenlere ve senin yazdığın bilgilere
            dayanır. Hangisini alman gerektiğini söylemez; ikisini de bir ustaya
            kontrol ettir.
          </p>
        </Alert>
        {limits.length > 0 ? (
          <Alert
            icon={<Scale className="size-5" />}
            title="Bu karşılaştırma sınırlı"
          >
            <ul className="grid gap-1">
              {limits.map((limit) => (
                <li key={limit}>{limit}</li>
              ))}
            </ul>
          </Alert>
        ) : null}
      </div>

      <table className="bg-card w-full table-fixed border-collapse overflow-clip rounded-lg text-left">
        <caption className="sr-only">
          İki motosikletin raporları ve bilgileri
        </caption>
        <ColumnHeaders pair={pair} />
        <Criterion title="Genel risk" pair={pair}>
          {({ report }) => (
            <div className="grid gap-2">
              <RiskBadge level={report.overallRisk} />
              {report.overallRisk === "insufficient_evidence" ? (
                <p className="text-sm">Düşük risk demek değildir.</p>
              ) : null}
            </div>
          )}
        </Criterion>
        <Criterion title="Kanıt kalitesi" pair={pair}>
          {({ report }) => getEvidenceText(report)}
        </Criterion>
        <Criterion title="İncelenen fotoğraf" pair={pair}>
          {({ photoCount }) => `${photoCount} fotoğraf`}
        </Criterion>
        <Criterion
          title="Fotoğrafta görülenler"
          note="Bulgu sayısı tek başına sonuç değildir."
          pair={pair}
        >
          {({ report }) => <Findings findings={report.findings} />}
        </Criterion>
        <tbody className="border-t">
          <CriterionTitle title="Fotoğraftan değerlendirilemeyenler" />
          <tr>
            <td colSpan={2} className="px-3 pt-1 pb-3 md:px-6">
              <p className="text-muted-foreground text-sm">İkisinde de</p>
              <TopicList topics={topics.shared} />
            </td>
          </tr>
          <tr>
            {pair.map(({ id }, index) => (
              <td key={id} className={cellClass}>
                <p className="text-muted-foreground text-sm">Yalnızca bunda</p>
                {topics.own[index].length > 0 ? (
                  <TopicList topics={topics.own[index]} />
                ) : (
                  <p>Ek konu yazılmadı</p>
                )}
              </td>
            ))}
          </tr>
        </tbody>
        <Criterion title="Tür ve model yılı" pair={pair}>
          {({ motorcycle }) =>
            `${vehicleTypeLabels[motorcycle.vehicleType]}, ${motorcycle.modelYear}`
          }
        </Criterion>
        <Criterion
          title="Kilometre"
          note="Senin yazdığın bilgi; doğrulanmadı."
          pair={pair}
        >
          {({ motorcycle: { mileageKm } }) =>
            mileageKm === null ? UNKNOWN : formatKm(mileageKm)
          }
        </Criterion>
        <Criterion
          title="İstenen fiyat"
          note="Senin yazdığın bilgi; piyasa değeri değildir."
          pair={pair}
        >
          {({ motorcycle: { askingPrice, currency } }) =>
            askingPrice === null ? UNKNOWN : formatPrice(askingPrice, currency)
          }
        </Criterion>
      </table>
    </div>
  );
}

type PairCells = { pair: ComparedPair };

/** Ad satırı kaydırırken üstte kalır: hangi sütun hangi motosiklet, hep görünür. */
function ColumnHeaders({ pair }: PairCells) {
  return (
    <thead className="surface-hero">
      <tr>
        {pair.map(({ id, previewUrl }) => (
          <td key={id} className="w-1/2 p-0 not-first:border-l">
            <span className="bg-overlay relative grid aspect-4/3 place-items-center overflow-clip md:aspect-2/1">
              <PhotoPreview src={previewUrl} alt="" compact eager />
              <span aria-hidden className="light-pass" />
            </span>
          </td>
        ))}
      </tr>
      <tr>
        {pair.map(({ id, motorcycle }) => (
          <th
            key={id}
            scope="col"
            className="surface-hero font-heading sticky top-0 z-1 w-1/2 not-first:border-l p-3 align-top text-lg font-bold wrap-anywhere md:px-6 md:text-xl"
          >
            {/* Çok uzun ad ekranı kaplamasın; tamamı rapor bağlantısında okunur. */}
            <span className="line-clamp-3">
              {getMotorcycleName(motorcycle)}
            </span>
          </th>
        ))}
      </tr>
      <tr>
        {pair.map(({ id, motorcycle, completedAt }) => (
          <td key={id} className="w-1/2 px-3 pb-3 not-first:border-l md:px-6">
            <p className="text-hero-muted text-sm">{formatDate(completedAt)}</p>
            <Link
              href={`/analizler/${id}`}
              className="inline-flex min-h-11 scroll-mt-28 items-center font-semibold underline underline-offset-4"
            >
              Raporu aç
              <span className="sr-only">: {getMotorcycleName(motorcycle)}</span>
            </Link>
          </td>
        ))}
      </tr>
    </thead>
  );
}

function CriterionTitle({ title, note }: { title: string; note?: string }) {
  return (
    <tr>
      <th scope="rowgroup" colSpan={2} className="px-3 pt-3 md:px-6">
        {title}
        {note ? (
          <span className="text-muted-foreground block text-sm font-normal">
            {note}
          </span>
        ) : null}
      </th>
    </tr>
  );
}

type CriterionProps = {
  title: string;
  note?: string;
  pair: ComparedPair;
  children: (item: ComparedAnalysis) => ReactNode;
};

/** Başlık iki sütunun üstünde durur: 360 px'te değerlere tam genişlik kalır. */
function Criterion({ title, note, pair, children }: CriterionProps) {
  return (
    <tbody className="border-t">
      <CriterionTitle title={title} note={note} />
      <tr>
        {pair.map((item) => (
          <td key={item.id} className={cellClass}>
            {children(item)}
          </td>
        ))}
      </tr>
    </tbody>
  );
}

function Findings({ findings }: { findings: Finding[] }) {
  if (findings.length === 0) {
    return <p>Görünür bulgu yok. Bu, sorun olmadığı anlamına gelmez.</p>;
  }
  return (
    <ul className="grid gap-4">
      {findings.map((finding, index) => (
        <li key={index} className="grid gap-1">
          <p className="font-semibold">{finding.location}</p>
          <p>{finding.title}</p>
          <SeverityBadge severity={finding.severity} />
          <p className="text-muted-foreground text-sm">
            Fotoğraftan: {confidenceLabels[finding.confidence].toLowerCase()}
          </p>
        </li>
      ))}
    </ul>
  );
}

function TopicList({ topics }: { topics: string[] }) {
  return (
    <ul className="grid gap-1 wrap-anywhere">
      {topics.map((topic) => (
        <li key={topic}>{topic}</li>
      ))}
    </ul>
  );
}
