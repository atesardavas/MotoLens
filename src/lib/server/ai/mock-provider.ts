import "server-only";

import { setTimeout as wait } from "node:timers/promises";

import { ProviderError, type AIAnalysisProvider } from "./provider";
import type { ReportOutput } from "./report-schema";

const USAGE = { inputTokens: 1000, outputTokens: 200, costUsd: 0 };

const report: ReportOutput = {
  motorcycle_visible: true,
  summary:
    "SAHTE SONUÇ (mock): Bu metin bir deneme çıktısıdır; fotoğraflar incelenmedi.",
  overall_risk: "insufficient_evidence",
  evidence_quality: "poor",
  findings: [
    {
      category: "other",
      title: "Sahte bulgu (mock)",
      location: "Örnek bölge",
      description: "Akışı denemek için yazılmış örnek metin.",
      severity: "unknown",
      confidence: "low",
      photo_index: 0,
      recommended_check: "Bu bulguyu dikkate alma.",
    },
  ],
  not_assessable: [],
  buyer_checklist: ["Örnek madde (mock)."],
};

/**
 * MOCK — hiçbir servise bağlanmaz, ücret doğurmaz ve fotoğrafa bakmaz. Motosikletin
 * notundaki işaret davranışı seçer: [mock:hata], [mock:bozuk], [mock:yavas].
 */
export function createMockProvider(): AIAnalysisProvider {
  return {
    name: "mock",
    model: "mock",
    async analyze({ vehicle }, { signal }) {
      const mode = /\[mock:(\w+)\]/.exec(vehicle.notes ?? "")?.[1];
      await wait(mode === "yavas" ? 4_000 : 200, undefined, { signal });
      if (mode === "hata") throw new ProviderError("provider_error", false);
      if (mode === "bozuk") return { text: '{"summary": "yarım', usage: USAGE };
      return { text: JSON.stringify(report), usage: USAGE };
    },
  };
}
