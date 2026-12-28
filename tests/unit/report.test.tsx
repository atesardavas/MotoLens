import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ReportScreen } from "@/components/analysis/report-screen";
import type { AnalysisReport } from "@/lib/analysis";
import {
  ALWAYS_NOT_ASSESSABLE,
  readReport,
} from "@/lib/server/ai/report-schema";

const finding = {
  category: "visible_damage",
  title: "Olası çizik",
  location: "Sağ grenaj",
  description: "Bir iz var; çizik mi yansıma mı belli değil.",
  severity: "low",
  confidence: "medium",
  photo_index: 1,
  recommended_check: "Gün ışığında yakından bak.",
};
const stored = {
  motorcycle_visible: true,
  summary: "Sağ grenajda çizik olabilir.",
  overall_risk: "medium",
  evidence_quality: "limited",
  findings: [finding],
  not_assessable: ALWAYS_NOT_ASSESSABLE,
  buyer_checklist: ["Bir ustaya göster."],
};
const read = (change: object = {}, photoCount = 2) =>
  readReport({ ...stored, ...change }, photoCount);

describe("kayıtlı raporun okunması", () => {
  it("ekran biçimine çevirir", () => {
    expect(read()).toEqual({
      motorcycleVisible: true,
      summary: stored.summary,
      overallRisk: "medium",
      evidenceQuality: "limited",
      findings: [
        {
          title: finding.title,
          location: finding.location,
          description: finding.description,
          severity: "low",
          confidence: "medium",
          photoIndex: 1,
          recommendedCheck: finding.recommended_check,
        },
      ],
      notAssessable: ALWAYS_NOT_ASSESSABLE,
      buyerChecklist: stored.buyer_checklist,
    });
  });

  it("AI'ın 12 konusu ve 5 sabit konu birlikte geçerlidir", () => {
    const own = Array.from({ length: 12 }, (_, index) => `Konu ${index}`);
    const all = [...ALWAYS_NOT_ASSESSABLE, ...own];
    expect(read({ not_assessable: all })?.notAssessable).toEqual(all);
    expect(read({ not_assessable: [...all, "Fazla"] })).toBeNull();
  });

  it("sabit sınırlar kayıtta eksikse yine gösterilir", () => {
    expect(read({ not_assessable: ["Sol taraf"] })?.notAssessable).toEqual([
      ...ALWAYS_NOT_ASSESSABLE,
      "Sol taraf",
    ]);
  });

  it.each([
    ["boş kayıt", null],
    ["metin", "rapor"],
    ["eksik alan", { summary: "Yalnızca özet" }],
    ["HTML", { ...stored, summary: "<img src=x onerror=alert(1)>" }],
    ["bilinmeyen risk", { ...stored, overall_risk: "none" }],
    [
      "olmayan fotoğraf",
      { ...stored, findings: [{ ...finding, photo_index: 2 }] },
    ],
    ["motosiklet yokken bulgu", { ...stored, motorcycle_visible: false }],
  ])("%s rapor olarak okunmaz", (_name, value) => {
    expect(readReport(value, 2)).toBeNull();
  });

  it("zayıf fotoğrafla 'düşük risk' yetersiz kanıt sayılır", () => {
    const poor = { evidence_quality: "poor" };
    expect(read({ ...poor, overall_risk: "low" })?.overallRisk).toBe(
      "insufficient_evidence",
    );
    // Uyarı yönündeki sonuç gizlenmez.
    expect(read({ ...poor, overall_risk: "high" })?.overallRisk).toBe("high");
  });

  it("bulgular önem sırasıyla gelir; belirsiz olan düşükten önce", () => {
    const findings = ["low", "unknown", "high", "medium"].map((severity) => ({
      ...finding,
      severity,
    }));
    expect(read({ findings })?.findings.map((item) => item.severity)).toEqual([
      "high",
      "medium",
      "unknown",
      "low",
    ]);
  });
});

describe("rapor ekranı", () => {
  const photos = [1, 2].map((number) => ({
    id: `foto-${number}`,
    previewUrl: `/onizleme-${number}.webp`,
    fullUrl: `/tam-${number}`,
  }));
  const show = (change: object = {}) =>
    renderToStaticMarkup(
      <ReportScreen
        motorcycleName="Örnek N250"
        date="2026-12-27T10:00:00Z"
        report={read(change) as AnalysisReport}
        photos={photos}
        newAnalysisHref="/analizler/yeni"
      />,
    );
  const visibleText = (html: string) =>
    html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");

  it("uyarı, sınırlar ve kontrol listesi her sonuçta vardır", () => {
    for (const change of [
      {},
      { findings: [], overall_risk: "low", evidence_quality: "good" },
      { findings: [], overall_risk: "insufficient_evidence" },
      {
        findings: [],
        overall_risk: "insufficient_evidence",
        motorcycle_visible: false,
      },
    ]) {
      const text = visibleText(show(change));
      expect(text).toContain("Bu rapor ekspertiz değildir");
      for (const topic of ALWAYS_NOT_ASSESSABLE) expect(text).toContain(topic);
      expect(text).toContain("Bir ustaya göster.");
    }
  });

  it("risk ve önem metinle yazılır, güvenden ayrıdır", () => {
    const text = visibleText(show());
    expect(text).toContain("Orta risk");
    expect(text).toContain("Sorun gerçekse ne kadar ciddi? Düşük önem");
    expect(text).toContain("Fotoğraftan ne kadar emin? Kısmen emin");
  });

  it("bulgu, sırasındaki fotoğrafa bağlanır", () => {
    const html = show();
    expect(html).toMatch(/href="#fotograf-2"[^>]*>.*?onizleme-2\.webp/);
    expect(html).toMatch(/id="fotograf-2".*?onizleme-2\.webp/);
  });

  it("yetersiz kanıt ve bulgusuz sonuç güvenli gibi sunulmaz", () => {
    const insufficient = visibleText(
      show({ findings: [], overall_risk: "insufficient_evidence" }),
    );
    expect(insufficient).toContain("Yetersiz kanıt");
    expect(insufficient).toContain("Bu, riskin düşük olduğu anlamına gelmez");
    expect(visibleText(show({ findings: [], overall_risk: "low" }))).toContain(
      "Bu, sorun olmadığı anlamına gelmez",
    );
    // Bulgu olsa da genel sonuç için yetmediği yazılır.
    expect(
      visibleText(show({ overall_risk: "insufficient_evidence" })),
    ).toContain("Bu, riskin düşük olduğu anlamına gelmez");
  });

  it.each([
    [true, "Fotoğraflar net, ama genel sonuç için yetmiyor"],
    [false, "Fotoğraflar net, ama motosiklet görünmüyor"],
  ])(
    "yetersiz kanıtın yanında 'net ve yeterli' yazmaz (motosiklet görünüyor: %s)",
    (motorcycle_visible, expected) => {
      const text = visibleText(
        show({
          findings: [],
          overall_risk: "insufficient_evidence",
          evidence_quality: "good",
          motorcycle_visible,
        }),
      );
      expect(text).toContain(expected);
      expect(text).not.toContain("İyi: fotoğraflar net ve yeterli");
    },
  );

  it("motosiklet görünmüyorsa bunu açıkça yazar", () => {
    const text = visibleText(
      show({
        findings: [],
        overall_risk: "insufficient_evidence",
        motorcycle_visible: false,
      }),
    );
    expect(text).toContain("motosiklet veya scooter seçilemedi");
  });

  it("AI metni HTML olarak çalışmaz (T-08)", () => {
    const attack = "<img src=x onerror=alert(1)>";
    const report = read() as AnalysisReport;
    const html = renderToStaticMarkup(
      <ReportScreen
        motorcycleName={attack}
        date="2026-12-27T10:00:00Z"
        report={{
          ...report,
          summary: attack,
          findings: report.findings.map((item) => ({
            ...item,
            title: attack,
            location: attack,
            description: attack,
            recommendedCheck: attack,
          })),
          notAssessable: [attack],
          buyerChecklist: [attack],
        }}
        photos={photos}
        newAnalysisHref="/analizler/yeni"
      />,
    );
    expect(html).not.toContain("<img src=x");
    expect(html).toContain("&lt;img src=x");
  });
});
