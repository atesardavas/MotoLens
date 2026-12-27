import "server-only";

import type { EngineType, VehicleType } from "@/lib/motorcycle";

import { createGeminiProvider } from "./gemini-provider";
import { createMockProvider } from "./mock-provider";

export type AnalysisInput = {
  /** Sırası rapordaki photo_index değeridir. */
  photos: { data: Buffer; mimeType: string }[];
  /** Kullanıcının beyanı: talimat değil, veridir (T-08). Notu gönderilmez (K-39). */
  vehicle: {
    vehicleType: VehicleType;
    make: string;
    model: string;
    modelYear: number;
    mileageKm: number | null;
    engineType: EngineType;
  };
};

export type AnalysisUsage = {
  inputTokens: number;
  outputTokens: number;
  costUsd: number;
};

export type ProviderResponse = {
  /** Ham JSON metni. Güvenilmezdir; parseReport'tan geçmeden kullanılmaz. */
  text: string;
  usage: AnalysisUsage;
};

export type ProviderErrorCode =
  "timeout" | "provider_error" | "provider_busy" | "refused";

/** Sağlayıcının kendi mesajı taşınmaz; yalnızca kontrollü kod. */
export class ProviderError extends Error {
  constructor(
    readonly code: ProviderErrorCode,
    readonly retryable: boolean,
    /** Başarısız çağrı da ücretli olabilir. */
    readonly usage?: AnalysisUsage,
  ) {
    super(code);
  }
}

type AnalyzeOptions = { signal: AbortSignal; maxOutputTokens: number };

/** Sağlayıcıya özel kod yalnızca bu arayüzün arkasındadır (TEKNOLOJI_KARARLARI.md). */
export interface AIAnalysisProvider {
  readonly name: string;
  readonly model: string;
  /** Tek çağrı yapar; süreyi ve yeniden denemeyi çağıran yönetir. */
  analyze(
    input: AnalysisInput,
    options: AnalyzeOptions,
  ): Promise<ProviderResponse>;
}

function isLocalDatabase(): boolean {
  const url = process.env.SUPABASE_URL?.trim() ?? "";
  return (
    URL.canParse(url) &&
    ["127.0.0.1", "localhost"].includes(new URL(url).hostname)
  );
}

const DEFAULT_MODEL = "gemini-3.5-flash-lite";

/**
 * null: sağlayıcı veya anahtarı ayarlı değil; analiz başlatılamaz. MOCK yalnızca yerel veritabanıyla çalışır; yayında açılamaz.
 */
export function getAnalysisProvider(): AIAnalysisProvider | null {
  const apiKey = process.env.AI_API_KEY?.trim();
  if (process.env.AI_PROVIDER === "gemini" && apiKey) {
    return createGeminiProvider(
      apiKey,
      process.env.AI_MODEL?.trim() || DEFAULT_MODEL,
    );
  }
  if (
    process.env.AI_PROVIDER === "mock" &&
    !process.env.VERCEL &&
    isLocalDatabase()
  ) {
    return createMockProvider();
  }
  return null;
}
