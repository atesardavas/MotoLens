import "server-only";

import { setTimeout as wait } from "node:timers/promises";

import type { AnalysisErrorCode } from "@/lib/analysis";

import {
  AI_MAX_ATTEMPTS,
  AI_MAX_OUTPUT_TOKENS,
  AI_RETRY_DELAY_MS,
  AI_TIMEOUT_MS,
} from "./ai/limits";
import {
  ProviderError,
  type AIAnalysisProvider,
  type AnalysisInput,
  type AnalysisUsage,
} from "./ai/provider";
import { parseReport, type ReportOutput } from "./ai/report-schema";
import { PHOTO_BUCKET } from "./photo-service";
import { createAdminClient } from "./supabase-admin";

/** Başlatılmış bir deneme. attempt: kaydın o andaki updated_at değeri (K-10). */
export type AnalysisAttempt = {
  ownerId: string;
  analysisId: string;
  attempt: string;
};

type Outcome = {
  usage: AnalysisUsage;
  durationMs: number;
} & ({ report: ReportOutput } | { errorCode: AnalysisErrorCode });

type RunnerOptions = { timeoutMs?: number; retryDelayMs?: number };

/** Zaman aşımını sağlayıcıya bırakmaz: sinyale uymayan çağrı da beklenmez. */
async function callOnce(
  provider: AIAnalysisProvider,
  input: AnalysisInput,
  timeoutMs: number,
) {
  const controller = new AbortController();
  let timer: NodeJS.Timeout | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      reject(new ProviderError("timeout", true));
      controller.abort();
    }, timeoutMs);
  });
  try {
    return await Promise.race([
      provider.analyze(input, {
        signal: controller.signal,
        maxOutputTokens: AI_MAX_OUTPUT_TOKENS,
      }),
      timeout,
    ]);
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Sağlayıcıyı çağırır. Geçici hata, zaman aşımı ve geçersiz çıktı bir kez daha denenir;
 * toplam çağrı AI_MAX_ATTEMPTS'i aşmaz. Ücret bütün denemeler için toplanır.
 */
export async function requestReport(
  provider: AIAnalysisProvider,
  input: AnalysisInput,
  {
    timeoutMs = AI_TIMEOUT_MS,
    retryDelayMs = AI_RETRY_DELAY_MS,
  }: RunnerOptions = {},
): Promise<Outcome> {
  const startedAt = performance.now();
  const usage = { inputTokens: 0, outputTokens: 0, costUsd: 0 };
  const addUsage = (used: AnalysisUsage | undefined) => {
    usage.inputTokens += used?.inputTokens ?? 0;
    usage.outputTokens += used?.outputTokens ?? 0;
    usage.costUsd += used?.costUsd ?? 0;
  };
  const finish = () => ({
    usage,
    durationMs: Math.round(performance.now() - startedAt),
  });

  let errorCode: AnalysisErrorCode = "provider_error";
  for (let attempt = 1; attempt <= AI_MAX_ATTEMPTS; attempt++) {
    if (attempt > 1) await wait(retryDelayMs);
    try {
      const response = await callOnce(provider, input, timeoutMs);
      addUsage(response.usage);
      const report = parseReport(response.text, input.photos.length);
      if (report) return { ...finish(), report };
      errorCode = "invalid_output";
    } catch (error) {
      if (!(error instanceof ProviderError)) {
        // Sağlayıcının mesajı istek içeriği taşıyabilir; yalnızca türü yazılır.
        console.error("[analiz]", error instanceof Error ? error.name : "?");
        errorCode = "provider_error";
        break;
      }
      addUsage(error.usage);
      errorCode = error.code;
      if (!error.retryable) break;
    }
  }
  return { ...finish(), errorCode };
}

type Claimed = {
  startedAt: string;
  motorcycleId: string;
  previous: AnalysisUsage & { durationMs: number };
};

/** pending → processing. Kayıt silinmişse, süresi dolmuşsa veya başkası aldıysa null. */
async function claim(
  { ownerId, analysisId, attempt }: AnalysisAttempt,
  provider: AIAnalysisProvider,
): Promise<Claimed | null> {
  const { data } = await createAdminClient()
    .from("analyses")
    .update({
      status: "processing",
      provider: provider.name,
      model: provider.model,
    })
    .eq("id", analysisId)
    .eq("owner_id", ownerId)
    .eq("status", "pending")
    .eq("updated_at", attempt)
    .select(
      "updated_at, motorcycle_id, input_tokens, output_tokens, cost_usd, ai_duration_ms",
    )
    .maybeSingle()
    .throwOnError();
  if (!data) return null;
  return {
    startedAt: data.updated_at,
    motorcycleId: data.motorcycle_id,
    previous: {
      inputTokens: data.input_tokens ?? 0,
      outputTokens: data.output_tokens ?? 0,
      costUsd: data.cost_usd ?? 0,
      durationMs: data.ai_duration_ms ?? 0,
    },
  };
}

/** null: bir fotoğrafın dosyası yok. */
async function loadInput(
  { ownerId, analysisId }: AnalysisAttempt,
  motorcycleId: string,
): Promise<AnalysisInput | null> {
  const admin = createAdminClient();
  const [{ data: motorcycle }, { data: images }] = await Promise.all([
    admin
      .from("motorcycles")
      .select(
        "vehicleType:vehicle_type, make, model, modelYear:model_year, mileageKm:mileage_km, engineType:engine_type, notes",
      )
      .eq("id", motorcycleId)
      .eq("owner_id", ownerId)
      .single()
      .throwOnError(),
    admin
      .from("analysis_images")
      .select("storage_path, mime_type")
      .eq("analysis_id", analysisId)
      .eq("owner_id", ownerId)
      .order("sort_order")
      .throwOnError(),
  ]);
  const files = await Promise.all(
    images.map(({ storage_path }) =>
      admin.storage.from(PHOTO_BUCKET).download(storage_path),
    ),
  );
  if (files.length === 0 || files.some(({ data }) => !data)) return null;
  const photos = await Promise.all(
    files.flatMap(({ data }, index) =>
      data
        ? [
            data.arrayBuffer().then((buffer) => ({
              data: Buffer.from(buffer),
              mimeType: images[index].mime_type,
            })),
          ]
        : [],
    ),
  );
  return { photos, vehicle: motorcycle };
}

/** Yalnızca bu denemenin "processing" kaydına yazar; geç gelen sonuç atılır (K-10). */
async function save(
  { ownerId, analysisId }: AnalysisAttempt,
  { startedAt, previous }: Claimed,
  outcome: Outcome,
): Promise<void> {
  const { data } = await createAdminClient()
    .from("analyses")
    .update({
      input_tokens: previous.inputTokens + outcome.usage.inputTokens,
      output_tokens: previous.outputTokens + outcome.usage.outputTokens,
      cost_usd: previous.costUsd + outcome.usage.costUsd,
      ai_duration_ms: previous.durationMs + outcome.durationMs,
      ...("report" in outcome
        ? {
            status: "completed" as const,
            result: outcome.report,
            completed_at: new Date().toISOString(),
          }
        : { status: "failed" as const, error_code: outcome.errorCode }),
    })
    .eq("id", analysisId)
    .eq("owner_id", ownerId)
    .eq("status", "processing")
    .eq("updated_at", startedAt)
    .select("id")
    .throwOnError();
  if (data.length === 0) console.warn("[analiz] geç gelen sonuç yazılmadı");
}

const NOTHING_USED = {
  usage: { inputTokens: 0, outputTokens: 0, costUsd: 0 },
  durationMs: 0,
};

/**
 * after() içinde, yanıttan sonra çalışır (K-03). Oturumu değil, başlatırken doğrulanmış
 * sahibi kullanır. Hiçbir durumda hata fırlatmaz; yazılamayan kayıt takılma süresi
 * dolunca "failed" sayılır.
 */
export async function runAnalysis(
  job: AnalysisAttempt,
  provider: AIAnalysisProvider,
  options?: RunnerOptions,
): Promise<void> {
  try {
    const claimed = await claim(job, provider);
    if (!claimed) return;
    let outcome: Outcome;
    try {
      const input = await loadInput(job, claimed.motorcycleId);
      outcome = input
        ? await requestReport(provider, input, options)
        : { ...NOTHING_USED, errorCode: "photo_missing" };
    } catch (error) {
      console.error("[analiz]", error instanceof Error ? error.name : "?");
      outcome = { ...NOTHING_USED, errorCode: "internal" };
    }
    await save(job, claimed, outcome);
  } catch (error) {
    console.error("[analiz]", error instanceof Error ? error.name : "?");
  }
}
