/**
 * Analiz ekranlarının ortak tipleri ve Türkçe etiketleri.
 * Kaynak: AI_ANALIZ_CIKTISI.md ve docs/MIMARI_OZET.md. Zod şeması FAZ-07'dedir.
 */
export type RiskLevel = "low" | "medium" | "high" | "insufficient_evidence";
export type EvidenceQuality = "good" | "limited" | "poor";
export type Severity = "low" | "medium" | "high" | "unknown";
export type Confidence = "low" | "medium" | "high";

// "draft" ekranı (fotoğraf ekleme) FAZ-06'dadır.
export type AnalysisStatus = "pending" | "processing" | "completed" | "failed";

export type Finding = {
  title: string;
  location: string;
  description: string;
  severity: Severity;
  confidence: Confidence;
  /** 0'dan başlar; ekranda +1 gösterilir. Kesin karar: A-14 */
  photoIndex: number;
  recommendedCheck: string;
};

export type AnalysisReport = {
  summary: string;
  overallRisk: RiskLevel;
  evidenceQuality: EvidenceQuality;
  findings: Finding[];
  notAssessable: string[];
  buyerChecklist: string[];
};

export type Motorcycle = {
  id: string;
  name: string;
  modelYear: number;
  mileageKm: number;
  askingPrice: number;
};

export type AnalysisListItem = {
  id: string;
  motorcycleName: string;
  createdAt: string;
} & (
  | { status: "completed"; overallRisk: RiskLevel }
  | { status: Exclude<AnalysisStatus, "completed"> }
);

export const evidenceLabels: Record<EvidenceQuality, string> = {
  good: "İyi: fotoğraflar net ve yeterli",
  limited: "Sınırlı: bazı bölgeler seçilemiyor",
  poor: "Zayıf: fotoğraflar değerlendirmeye yetmiyor",
};

export const severityLabels: Record<Severity, string> = {
  low: "Düşük",
  medium: "Orta",
  high: "Yüksek",
  unknown: "Belirsiz",
};

export const confidenceLabels: Record<Confidence, string> = {
  low: "Az emin",
  medium: "Kısmen emin",
  high: "Oldukça emin",
};
