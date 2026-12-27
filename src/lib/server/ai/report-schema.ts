import "server-only";

import { z } from "zod";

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

/** AI sözleşmesi: AI_ANALIZ_CIKTISI.md. Fazla alanlar atılır, eksik alan reddedilir. */
export const reportSchema = z
  .object({
    /** Fotoğraflarda motosiklet veya scooter var mı? (A-14) */
    motorcycle_visible: z.boolean(),
    summary: text(1000),
    overall_risk: z.enum(["low", "medium", "high", "insufficient_evidence"]),
    evidence_quality: z.enum(["good", "limited", "poor"]),
    findings: z.array(findingSchema).max(12),
    not_assessable: z.array(text(200)).max(12),
    buyer_checklist: z.array(text(300)).min(1).max(12),
  })
  // Motosiklet görünmüyorsa risk sonucu veya bulgu yazılamaz.
  .refine(
    (report) =>
      report.motorcycle_visible ||
      (report.overall_risk === "insufficient_evidence" &&
        report.findings.length === 0),
  );

export type ReportOutput = z.infer<typeof reportSchema>;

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
  if (data.findings.some(({ photo_index }) => photo_index >= photoCount)) {
    return null;
  }
  return {
    ...data,
    not_assessable: [
      ...new Set([...ALWAYS_NOT_ASSESSABLE, ...data.not_assessable]),
    ],
  };
}
