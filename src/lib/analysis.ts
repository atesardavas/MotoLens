/**
 * Analiz ekranlarının ortak tipleri ve Türkçe etiketleri.
 * Kaynak: AI_ANALIZ_CIKTISI.md ve docs/MIMARI_OZET.md. Zod şeması:
 * src/lib/server/ai/report-schema.ts
 */
import type { Message } from "@/lib/form-state";

export type RiskLevel = "low" | "medium" | "high" | "insufficient_evidence";
export type EvidenceQuality = "good" | "limited" | "poor";
export type Severity = "low" | "medium" | "high" | "unknown";
export type Confidence = "low" | "medium" | "high";

export type AnalysisStatus = "pending" | "processing" | "completed" | "failed";

/** analyses.error_code değerleri. Sağlayıcının kendi mesajı saklanmaz. */
export type AnalysisErrorCode =
  | "timeout"
  | "provider_error"
  | "provider_busy"
  | "refused"
  | "invalid_output"
  | "photo_missing"
  | "stalled"
  | "internal"
  | typeof DELETING;

/** Silme başladı ama tamamlanmadı. Bu kayıt yeniden başlatılamaz, yalnızca silinir. */
export const DELETING = "deleting";

const RETRY = "Fotoğrafların duruyor; yeniden deneyebilirsin.";
const DEFAULT_ERROR = `Beklenmeyen bir sorun oluştu. ${RETRY}`;

const analysisErrorTexts: Record<AnalysisErrorCode, string> = {
  timeout: `İnceleme servisi zamanında yanıt vermedi. ${RETRY}`,
  provider_error: `İnceleme servisine ulaşılamadı. ${RETRY}`,
  provider_busy:
    "İnceleme servisinin ücretsiz kullanım sınırı dolmuş olabilir. Fotoğrafların duruyor; daha sonra yeniden dene.",
  refused:
    "İnceleme servisi bu fotoğrafları incelemeyi kabul etmedi. Başka fotoğraflarla yeni bir analiz başlatabilirsin.",
  invalid_output: `İnceleme servisinden geçerli bir sonuç gelmedi. ${RETRY}`,
  photo_missing:
    "Fotoğraflardan birinin dosyası bulunamadı. Fotoğrafları yeniden ekleyerek yeni bir analiz başlat.",
  stalled: `İnceleme yarıda kesildi. ${RETRY}`,
  internal: DEFAULT_ERROR,
  deleting:
    "Fotoğrafların bir kısmı silinmiş olabilir. Kalanları kaldırmak için analizi yeniden sil.",
};

export function getAnalysisErrorText(code: string | null): string {
  return code !== null && Object.hasOwn(analysisErrorTexts, code)
    ? analysisErrorTexts[code as AnalysisErrorCode]
    : DEFAULT_ERROR;
}

/** Analizin başlamama nedenleri (start_analysis fonksiyonu ve sunucu ayarı) */
export type StartErrorCode =
  | "already_started"
  | "no_photos"
  | "photo_deleting"
  | "busy"
  | "user_limit"
  | "app_limit"
  | "not_configured"
  | typeof DELETING;

export const startErrorMessages: Record<StartErrorCode, Message> = {
  already_started: {
    title: "Analiz zaten başlatılmış",
    description: "Durumunu görmek için sayfayı yenile.",
  },
  no_photos: {
    title: "Analiz başlatılamadı",
    description: "Taslakta fotoğraf yok. Önce en az bir fotoğraf ekle.",
  },
  photo_deleting: {
    title: "Analiz başlatılamadı",
    description:
      "Bir fotoğrafın silinmesi tamamlanmadı. Sayfayı yenile, önizlemesi açılmayan fotoğrafı yeniden sil ve tekrar dene.",
  },
  busy: {
    title: "Başka bir analizin sürüyor",
    description: "Aynı anda bir analiz çalışır. O bitince yeniden dene.",
  },
  user_limit: {
    title: "Bugünkü analiz sınırına ulaştın",
    description: "Fotoğrafların duruyor. Yarın yeniden deneyebilirsin.",
  },
  app_limit: {
    title: "Bugün için analiz kapasitesi doldu",
    description: "Fotoğrafların duruyor. Yarın yeniden deneyebilirsin.",
  },
  not_configured: {
    title: "Analiz henüz kullanıma açık değil",
    description: "Fotoğrafların bu taslakta durur.",
  },
  deleting: {
    title: "Bu analiz siliniyor",
    description: "Silinmeye başlayan analiz yeniden başlatılamaz.",
  },
};

/** Silme yarıda kaldı: ne oldu, ne duruyor, ne yapılmalı? */
export const deletionErrorMessages = {
  analysis: {
    title: "Silme tamamlanamadı",
    description:
      "Fotoğrafların bir kısmı silinmiş olabilir. Kaydın duruyor; biraz sonra yeniden sil.",
  },
  motorcycle: {
    title: "Silme tamamlanamadı",
    description:
      "Bağlı bir analizin fotoğrafları silinemedi. Motosiklet kaydın duruyor; biraz sonra yeniden sil.",
  },
  account: {
    title: "Hesabın silinmedi",
    description:
      "Fotoğraflarının veya hesabının silinmesi tamamlanamadı. Verilerinin bir kısmı silinmiş olabilir; biraz sonra yeniden dene.",
  },
} satisfies Record<string, Message>;

export type Finding = {
  title: string;
  location: string;
  description: string;
  severity: Severity;
  confidence: Confidence;
  /** 0'dan başlar; ekranda +1 gösterilir (A-14). */
  photoIndex: number;
  recommendedCheck: string;
};

export type AnalysisReport = {
  motorcycleVisible: boolean;
  summary: string;
  overallRisk: RiskLevel;
  evidenceQuality: EvidenceQuality;
  findings: Finding[];
  notAssessable: string[];
  buyerChecklist: string[];
};

/** Raporun fotoğrafı. Dizideki yeri, bulgunun `photoIndex` değeridir. */
export type ReportPhoto = {
  id: string;
  /** Kısa ömürlü küçük önizleme. null: bağlantı üretilemedi. */
  previewUrl: string | null;
  /** Tam boy; yalnızca istenince açılır. */
  fullUrl: string;
};

/** Geçmişte görünen durum; "deleting" yarım kalmış silmedir. */
export type ListedStatus = AnalysisStatus | "draft" | typeof DELETING;

export type AnalysisListItem = {
  id: string;
  motorcycleName: string;
  createdAt: string;
  status: ListedStatus;
  /** Yalnızca "completed" kaydında; null: kayıtlı sonuç okunamadı. */
  overallRisk: RiskLevel | null;
  /** İlk fotoğrafın kısa ömürlü küçük önizlemesi */
  previewUrl: string | null;
};

const evidenceLabels: Record<EvidenceQuality, string> = {
  good: "İyi: fotoğraflar net ve yeterli",
  limited: "Sınırlı: bazı bölgeler seçilemiyor",
  poor: "Zayıf: fotoğraflar değerlendirmeye yetmiyor",
};

/** Net fotoğraf da yetersiz kalabilir; "iyi ve yeterli" o zaman sonuçla çelişir (K-44). */
export function getEvidenceText({
  evidenceQuality,
  overallRisk,
  motorcycleVisible,
}: AnalysisReport): string {
  if (evidenceQuality !== "good" || overallRisk !== "insufficient_evidence") {
    return evidenceLabels[evidenceQuality];
  }
  return motorcycleVisible
    ? "Fotoğraflar net, ama genel sonuç için yetmiyor"
    : "Fotoğraflar net, ama motosiklet görünmüyor";
}

export const severityLabels: Record<Severity, string> = {
  low: "Düşük önem",
  medium: "Orta önem",
  high: "Yüksek önem",
  unknown: "Önemi belirsiz",
};

export const confidenceLabels: Record<Confidence, string> = {
  low: "Az emin",
  medium: "Kısmen emin",
  high: "Oldukça emin",
};
