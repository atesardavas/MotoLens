import { RiskMeanings } from "./risk-legend";

const terms = [
  {
    term: "Önem",
    text: "Görülen iz gerçekten bir sorunsa ne kadar ciddi olur? Güvenlik veya masraf açısından bakılır.",
  },
  {
    term: "Güven",
    text: "Fotoğraf bunu ne kadar açık gösteriyor? “Az emin” bir bulgu yanlış olabilir; yine de yerinde bak.",
  },
  {
    term: "Kanıt kalitesi",
    text: "Fotoğraflar bir bütün olarak ne kadar net ve yeterli? Zayıfsa genel sonuca güvenme.",
  },
];

/** Rapordaki etiketlerin sözlüğü; istenince açılır. */
export function ReportGlossary() {
  return (
    <details className="bg-muted rounded-md px-4">
      <summary className="min-h-11 content-center font-semibold">
        Bu etiketler ne demek?
      </summary>
      <div className="grid gap-6 pt-2 pb-4">
        <RiskMeanings className="md:grid-cols-2" />
        <dl className="grid gap-4 md:grid-cols-3">
          {terms.map(({ term, text }) => (
            <div key={term}>
              <dt className="font-semibold">{term}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </details>
  );
}
