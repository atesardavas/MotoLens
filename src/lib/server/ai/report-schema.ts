import "server-only";

import { z } from "zod";

import type { AnalysisReport, RiskLevel, Severity } from "@/lib/analysis";

import { AI_MAX_OUTPUT_CHARS } from "./limits";

/** Fotoğraftan hiçbir zaman değerlendirilemeyenler. AI yazmasa da rapora eklenir. */
export const ALWAYS_NOT_ASSESSABLE = [
  "Motorun iç mekanik durumu",
  "Fren ve ABS performansı",
  "Elektronik sistemler",
  "Şasi doğruluğu",
  "Kilometre bilgisinin gerçekliği",
];

/**
 * Düz metin. Ekranda zaten HTML olarak çalışmaz; etiket ve bağlantı yine de reddedilir:
 * fotoğraftaki bir yazı rapora sahte bir adres sokamasın (T-08).
 */
const text = (max: number) =>
  z
    .string()
    .trim()
    .min(1)
    .max(max)
    .refine((value) => !/<\/?[a-z!]|https?:|www\.|\]\(/i.test(value));

export const FINDING_CATEGORIES = [
  "visible_damage",
  "wear",
  "corrosion",
  "leak",
  "tire",
  "missing_or_modified_part",
  "other",
] as const;

const findingSchema = z.object({
  category: z.enum(FINDING_CATEGORIES),
  title: text(120),
  location: text(120),
  description: text(600),
  severity: z.enum(["low", "medium", "high", "unknown"]),
  confidence: z.enum(["low", "medium", "high"]),
  /** 0'dan başlar; ekranda +1 gösterilir (A-14). */
  photo_index: z.int().min(0),
  recommended_check: text(400),
});

const riskFields = {
  overall_risk: z.enum(["low", "medium", "high", "insufficient_evidence"]),
  evidence_quality: z.enum(["good", "limited", "poor"]),
};

const AI_MAX_NOT_ASSESSABLE = 12;

const buildReportSchema = (maxNotAssessable: number) =>
  z
    .object({
      /** Fotoğraflarda motosiklet veya scooter var mı? (A-14) */
      motorcycle_visible: z.boolean(),
      summary: text(1000),
      ...riskFields,
      findings: z.array(findingSchema).max(12),
      not_assessable: z.array(text(200)).max(maxNotAssessable),
      buyer_checklist: z.array(text(300)).min(1).max(12),
    })
    // Motosiklet görünmüyorsa risk sonucu veya bulgu yazılamaz.
    .refine(
      (report) =>
        report.motorcycle_visible ||
        (report.overall_risk === "insufficient_evidence" &&
          report.findings.length === 0),
    );

/** AI sözleşmesi: AI_ANALIZ_CIKTISI.md. Fazla alanlar atılır, eksik alan reddedilir. */
export const reportSchema = buildReportSchema(AI_MAX_NOT_ASSESSABLE);

/** Kayıtlı raporda sunucunun eklediği sabit konular da vardır. */
const storedReportSchema = buildReportSchema(
  AI_MAX_NOT_ASSESSABLE + ALWAYS_NOT_ASSESSABLE.length,
);

export type ReportOutput = z.infer<typeof reportSchema>;

const withFixedTopics = (topics: string[]) => [
  ...new Set([...ALWAYS_NOT_ASSESSABLE, ...topics]),
];

const refersToMissingPhoto = (report: ReportOutput, photoCount: number) =>
  report.findings.some(({ photo_index }) => photo_index >= photoCount);

/** Ham AI metnini doğrular. null: geçersiz; rapor olarak kaydedilemez. */
export function parseReport(
  raw: string,
  photoCount: number,
): ReportOutput | null {
  if (raw.length > AI_MAX_OUTPUT_CHARS) return null;
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return null;
  }
  const { success, data } = reportSchema.safeParse(json);
  if (!success) return null;
  if (refersToMissingPhoto(data, photoCount)) return null;
  return { ...data, not_assessable: withFixedTopics(data.not_assessable) };
}

/** "Belirsiz", düşükten önce gelir: ciddi olabilir. */
const severityOrder: Severity[] = ["high", "medium", "unknown", "low"];

const storedRiskSchema = z.object(riskFields);

/** Yetersiz fotoğrafla verilen "düşük risk" güven vermesin (K-41). */
const getShownRisk = ({
  overall_risk,
  evidence_quality,
}: z.infer<typeof storedRiskSchema>) =>
  overall_risk === "low" && evidence_quality === "poor"
    ? "insufficient_evidence"
    : overall_risk;

/**
 * Listedeki risk: raporun tamamı okunmadan, raporda görünenle aynı değer. null: alanlar
 * geçersiz.
 */
export function readRisk(
  overallRisk: unknown,
  evidenceQuality: unknown,
): RiskLevel | null {
  const { success, data } = storedRiskSchema.safeParse({
    overall_risk: overallRisk,
    evidence_quality: evidenceQuality,
  });
  return success ? getShownRisk(data) : null;
}

/**
 * Veritabanındaki raporu yeniden doğrulayıp ekran biçimine çevirir. null: kayıt
 * bozuk; rapor olarak gösterilemez.
 */
export function readReport(
  stored: unknown,
  photoCount: number,
): AnalysisReport | null {
  const { success, data } = storedReportSchema.safeParse(stored);
  if (!success || refersToMissingPhoto(data, photoCount)) return null;
  return {
    motorcycleVisible: data.motorcycle_visible,
    summary: data.summary,
    overallRisk: getShownRisk(data),
    evidenceQuality: data.evidence_quality,
    findings: data.findings
      .map((finding) => ({
        title: finding.title,
        location: finding.location,
        description: finding.description,
        severity: finding.severity,
        confidence: finding.confidence,
        photoIndex: finding.photo_index,
        recommendedCheck: finding.recommended_check,
      }))
      .sort(
        (a, b) =>
          severityOrder.indexOf(a.severity) - severityOrder.indexOf(b.severity),
      ),
    notAssessable: withFixedTopics(data.not_assessable),
    buyerChecklist: data.buyer_checklist,
  };
}
