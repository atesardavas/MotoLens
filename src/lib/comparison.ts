/** Karşılaştırma ekranının ortak tipleri ve hesapları. Puan veya kazanan üretilmez (K-64). */
import type { AnalysisReport, RiskLevel } from "@/lib/analysis";
import type { MotorcycleSummary } from "@/lib/motorcycle";

export const COMPARISON_PATH = "/analizler/karsilastir";

type ComparisonStep = { ilk?: string; ikinci?: string; sayfa?: number };

/** Ekranın bulunduğu adım; "Tekrar dene" ve giriş sonrası dönüş aynı yere gider. */
export function getComparisonPath({ ilk, ikinci, sayfa = 1 }: ComparisonStep) {
  const params = new URLSearchParams();
  if (ilk) params.set("ilk", ilk);
  if (ilk && ikinci) params.set("ikinci", ikinci);
  else if (sayfa > 1) params.set("sayfa", String(sayfa));
  return params.size > 0 ? `${COMPARISON_PATH}?${params}` : COMPARISON_PATH;
}

/** Seçim listesinin satırı: motosiklet ve en son tamamlanan raporu */
export type ComparisonCandidate = {
  /** Analizin kimliği */
  id: string;
  motorcycleId: string;
  motorcycleName: string;
  completedAt: string | null;
  /** null: kayıtlı sonuç okunamadı. */
  overallRisk: RiskLevel | null;
  previewUrl: string | null;
};

export type ComparedAnalysis = {
  id: string;
  motorcycle: MotorcycleSummary;
  photoCount: number;
  previewUrl: string | null;
  completedAt: string;
  report: AnalysisReport;
};

export type ComparedPair = [ComparedAnalysis, ComparedAnalysis];

/** Karşılaştırmayı zayıflatan nedenler; boşsa bilinen bir fark yoktur. */
export function getComparisonLimits([first, second]: ComparedPair): string[] {
  const limits: string[] = [];
  const isInsufficient = ({ report }: ComparedAnalysis) =>
    report.overallRisk === "insufficient_evidence";
  if (isInsufficient(first) || isInsufficient(second)) {
    limits.push(
      isInsufficient(first) && isInsufficient(second)
        ? "İkisinde de kanıt yetersiz. Bu, risklerin düşük olduğu anlamına gelmez."
        : "Birinde kanıt yetersiz. Bu, riskinin düşük olduğu anlamına gelmez.",
    );
  }
  if (first.photoCount !== second.photoCount) {
    limits.push(
      `Fotoğraf sayısı farklı: ${first.photoCount} ve ${second.photoCount}. Çok fotoğrafta daha çok bulgu görülebilir.`,
    );
  }
  if (first.report.evidenceQuality !== second.report.evidenceQuality) {
    limits.push(
      "Kanıt kalitesi farklı. Fotoğrafı zayıf olanda bazı sorunlar görülmemiş olabilir.",
    );
  } else if (first.report.evidenceQuality !== "good") {
    limits.push(
      "İkisinin de fotoğrafları tam yeterli değil. Görülmeyen sorunlar olabilir.",
    );
  }
  return limits;
}

/** Değerlendirilemeyen konular: ikisinde de olanlar ve yalnızca birinde olanlar */
export function splitTopics([first, second]: ComparedPair) {
  const [a, b] = [first.report.notAssessable, second.report.notAssessable];
  return {
    shared: a.filter((topic) => b.includes(topic)),
    own: [
      a.filter((topic) => !b.includes(topic)),
      b.filter((topic) => !a.includes(topic)),
    ] as const,
  };
}
