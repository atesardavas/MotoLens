/**
 * MOCK — uydurma örnek veri. Gerçek kişi, araç, ilan veya marka içermez.
 * Yalnızca ana sayfadaki örnek bulguda kullanılır ve orada örnek olduğu yazar.
 */
import type { Finding } from "@/lib/analysis";

export const mockFinding: Finding = {
  title: "Pas rengi ve kuruluk",
  location: "Zincir ve arka dişli",
  description:
    "Zincir baklalarında turuncuya dönen bir renk seçiliyor. Yağlama yapılmamış olabilir.",
  severity: "medium",
  confidence: "high",
  photoIndex: 2,
  recommendedCheck:
    "Zincir gerginliğini ve dişli uçlarının aşınmasını ustaya ölçtür.",
};
