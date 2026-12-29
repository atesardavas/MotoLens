import "server-only";

import { z } from "zod";

import type { ComparedAnalysis, ComparisonCandidate } from "@/lib/comparison";
import { getDbErrorKind, type DbErrorKind } from "@/lib/db-errors";
import { getMotorcycleName, type MotorcycleSummary } from "@/lib/motorcycle";
import { createUserClient } from "@/lib/supabase/server";

import { readReport, readRisk } from "./ai/report-schema";
import { SUMMARY_COLUMNS } from "./motorcycle-service";
import { signPhotos } from "./photo-service";

type Result<T> = { data: T; error: null } | { data: null; error: DbErrorKind };

export const CANDIDATE_PAGE_SIZE = 20;

/**
 * Raporu hazır motosikletler, her biri en son raporuyla. Tek veritabanı sorgusu ve tek
 * önizleme isteği yapar; raporun tamamı okunmaz.
 */
export async function listCandidates(
  ownerId: string,
  page = 1,
): Promise<Result<{ items: ComparisonCandidate[]; hasNext: boolean }>> {
  const client = await createUserClient();
  const from = (page - 1) * CANDIDATE_PAGE_SIZE;
  const { data, error } = await client
    .from("motorcycles")
    .select(
      "id, make, model, analyses!inner(id, completedAt:completed_at, overallRisk:result->>overall_risk, evidenceQuality:result->>evidence_quality, images:analysis_images(preview_path))",
    )
    .eq("owner_id", ownerId)
    .eq("analyses.owner_id", ownerId)
    .eq("analyses.status", "completed")
    .order("created_at", { ascending: false })
    .order("id")
    .order("completed_at", { referencedTable: "analyses", ascending: false })
    .limit(1, { referencedTable: "analyses" })
    .order("sort_order", { referencedTable: "analyses.analysis_images" })
    .limit(1, { referencedTable: "analyses.analysis_images" })
    // Bir fazla satır istenir: sonraki sayfa var mı?
    .range(from, from + CANDIDATE_PAGE_SIZE);
  if (error) return { data: null, error: getDbErrorKind(error.code) };

  const rows = data
    .slice(0, CANDIDATE_PAGE_SIZE)
    .flatMap(({ analyses: [analysis], ...motorcycle }) =>
      analysis ? [{ motorcycle, analysis }] : [],
    );
  const urls = await signPhotos(
    client,
    rows.flatMap(({ analysis }) =>
      analysis.images.map(({ preview_path }) => preview_path),
    ),
  );
  return {
    data: {
      items: rows.map(({ motorcycle, analysis }) => ({
        id: analysis.id,
        motorcycleId: motorcycle.id,
        motorcycleName: getMotorcycleName(motorcycle),
        completedAt: analysis.completedAt,
        overallRisk: readRisk(analysis.overallRisk, analysis.evidenceQuality),
        previewUrl: urls.get(analysis.images[0]?.preview_path ?? "") ?? null,
      })),
      hasNext: data.length > CANDIDATE_PAGE_SIZE,
    },
    error: null,
  };
}

export type SelectedAnalysis = {
  id: string;
  motorcycle: MotorcycleSummary;
  /** null: analiz tamamlanmadı veya kayıtlı rapor bozuk; karşılaştırılamaz. */
  compared: ComparedAnalysis | null;
};

/**
 * Verilen analizleri istenen sırayla, tek sorguda okur. Biri bile bulunamazsa veya
 * başkasınınsa sonuç "not_found" olur; hangisi olduğu söylenmez.
 */
export async function getSelectedAnalyses(
  ownerId: string,
  requestedIds: string[],
): Promise<Result<SelectedAnalysis[]>> {
  if (!z.array(z.uuid()).min(1).max(2).safeParse(requestedIds).success) {
    return { data: null, error: "not_found" };
  }
  // Veritabanı kimliği küçük harfle döndürür.
  const ids = requestedIds.map((id) => id.toLowerCase());
  const client = await createUserClient();
  const { data, error } = await client
    .from("analyses")
    .select(
      `id, status, completed_at, result, motorcycle:motorcycles(${SUMMARY_COLUMNS}), images:analysis_images(preview_path)`,
    )
    .in("id", ids)
    .eq("owner_id", ownerId)
    .order("sort_order", { referencedTable: "analysis_images" });
  if (error) return { data: null, error: getDbErrorKind(error.code) };

  const rows = ids.flatMap((id) => data.filter((row) => row.id === id));
  if (rows.length !== ids.length) return { data: null, error: "not_found" };

  const urls = await signPhotos(
    client,
    rows.flatMap(({ images }) =>
      images.slice(0, 1).map(({ preview_path }) => preview_path),
    ),
  );
  return {
    data: rows.map(({ id, motorcycle, images, ...row }) => {
      const report =
        row.status === "completed"
          ? readReport(row.result, images.length)
          : null;
      return {
        id,
        motorcycle,
        compared:
          report && row.completed_at
            ? {
                id,
                motorcycle,
                photoCount: images.length,
                previewUrl: urls.get(images[0]?.preview_path ?? "") ?? null,
                completedAt: row.completed_at,
                report,
              }
            : null,
      };
    }),
    error: null,
  };
}
