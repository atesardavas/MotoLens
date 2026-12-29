import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ComparisonTable } from "@/components/analysis/comparison-table";
import type { AnalysisReport, Finding } from "@/lib/analysis";
import {
  getComparisonLimits,
  getComparisonPath,
  splitTopics,
  type ComparedAnalysis,
} from "@/lib/comparison";

const finding: Finding = {
  title: "Pas rengi",
  location: "Zincir",
  description: "Turuncu bir renk seçiliyor.",
  severity: "unknown",
  confidence: "low",
  photoIndex: 0,
  recommendedCheck: "Ustaya göster.",
};

function item(
  id: string,
  report: Partial<AnalysisReport> = {},
  change: Partial<ComparedAnalysis> = {},
): ComparedAnalysis {
  return {
    id,
    photoCount: 4,
    previewUrl: null,
    completedAt: "2026-12-27T10:00:00Z",
    motorcycle: {
      id: `m-${id}`,
      vehicleType: "motorcycle",
      make: "Örnek",
      model: id,
      modelYear: 2020,
      mileageKm: 12500,
      askingPrice: 90000,
      currency: "TRY",
    },
    report: {
      motorcycleVisible: true,
      summary: "Özet",
      overallRisk: "medium",
      evidenceQuality: "good",
      findings: [],
      notAssessable: ["Şasi doğruluğu"],
      buyerChecklist: ["Bir ustaya göster."],
      ...report,
    },
    ...change,
  };
}

const render = (first: ComparedAnalysis, second: ComparedAnalysis) =>
  renderToStaticMarkup(<ComparisonTable pair={[first, second]} />);

describe("karşılaştırmanın sınırı", () => {
  it("fotoğraf ve kanıt aynıysa ek uyarı yoktur, ekspertiz uyarısı kalır", () => {
    const pair = [item("A"), item("B")] as const;
    expect(getComparisonLimits([...pair])).toEqual([]);
    const html = render(...pair);
    expect(html).not.toContain("Bu karşılaştırma sınırlı");
    expect(html).toContain("Bu karşılaştırma ekspertiz değildir");
  });

  it("fotoğraf sayısı, kanıt kalitesi ve yetersiz kanıt ayrı ayrı yazılır", () => {
    const limits = getComparisonLimits([
      item("A", {}, { photoCount: 6 }),
      item("B", {
        evidenceQuality: "poor",
        overallRisk: "insufficient_evidence",
      }),
    ]);
    expect(limits).toHaveLength(3);
    expect(limits.join(" ")).toMatch(
      /Birinde kanıt yetersiz.*6 ve 4.*Kanıt kalitesi farklı/,
    );
  });

  it("ikisi de aynı derecede zayıfsa yine sınırlıdır", () => {
    const weak = { evidenceQuality: "limited" } as const;
    expect(getComparisonLimits([item("A", weak), item("B", weak)])).toEqual([
      expect.stringContaining("tam yeterli değil"),
    ]);
    const none = { overallRisk: "insufficient_evidence" } as const;
    expect(getComparisonLimits([item("A", none), item("B", none)])).toEqual([
      expect.stringContaining("İkisinde de kanıt yetersiz"),
    ]);
  });
});

it("adres, seçimi ve listenin sayfasını korur", () => {
  const path = "/analizler/karsilastir";
  expect(getComparisonPath({})).toBe(path);
  expect(getComparisonPath({ sayfa: 2 })).toBe(`${path}?sayfa=2`);
  expect(getComparisonPath({ ilk: "a", sayfa: 2 })).toBe(
    `${path}?ilk=a&sayfa=2`,
  );
  expect(getComparisonPath({ ilk: "a", ikinci: "b", sayfa: 2 })).toBe(
    `${path}?ilk=a&ikinci=b`,
  );
});

describe("karşılaştırma tablosu", () => {
  it("eksik kilometre ve fiyat 'Bilinmiyor' yazar; 0 bilinen değerdir", () => {
    const a = item("A");
    const b = item("B");
    const html = render(
      { ...a, motorcycle: { ...a.motorcycle, mileageKm: 0 } },
      {
        ...b,
        motorcycle: { ...b.motorcycle, mileageKm: null, askingPrice: null },
      },
    );
    expect(html.match(/Bilinmiyor/g)).toHaveLength(2);
    expect(html).toContain("0 km");
  });

  it("yetersiz kanıt ve bulgusuz rapor güven vermez; puan veya kazanan yoktur", () => {
    const html = render(
      item("A", { overallRisk: "insufficient_evidence" }),
      item("B", { overallRisk: "low" }),
    );
    expect(html.match(/Düşük risk demek değildir/g)).toHaveLength(1);
    expect(html.match(/sorun olmadığı anlamına gelmez/g)).toHaveLength(2);
    expect(html).not.toMatch(/puan|kazanan|daha iyi|öneri/i);
  });

  it("bulgunun önemi ve güveni yazar, metin HTML olarak çalışmaz", () => {
    const html = render(
      item("A", { findings: [{ ...finding, title: "<b>Pas</b>" }] }),
      item("B"),
    );
    expect(html).toContain("Önemi belirsiz");
    expect(html).toContain("Fotoğraftan: az emin");
    expect(html).toContain("&lt;b&gt;Pas&lt;/b&gt;");
    expect(html).not.toContain("<b>");
  });

  it("ortak ve ayrı konular ayrılır", () => {
    const a = item("A", { notAssessable: ["Şasi doğruluğu", "Sol taraf"] });
    expect(splitTopics([a, item("B")])).toEqual({
      shared: ["Şasi doğruluğu"],
      own: [["Sol taraf"], []],
    });
    expect(render(a, item("B"))).toContain("Ek konu yazılmadı");
  });
});
