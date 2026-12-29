/**
 * MOCK — uydurma örnek veri. Gerçek kişi, araç, ilan veya marka içermez.
 * Yalnızca ana sayfadaki örneklerde kullanılır ve orada örnek olduğu yazar.
 */
import type { Finding, RiskLevel } from "@/lib/analysis";

export const mockFinding: Finding = {
  title: "Pas rengi ve kuruluk",
  location: "Zincir ve arka dişli",
  description:
    "Zincirin üst kısmındaki baklalarda turuncuya dönen bir renk seçiliyor. Yağlama yapılmamış olabilir.",
  severity: "medium",
  confidence: "high",
  photoIndex: 2,
  recommendedCheck:
    "Zincir gerginliğini ve dişli uçlarının aşınmasını ustaya ölçtür.",
};

export const mockNotAssessable = [
  "Motorun iç mekanik durumu",
  "Fren gücü ve ABS",
  "Şasinin doğruluğu",
  "Kilometrenin gerçekliği",
];

export const mockChecklist = [
  "Soğuk motoru kendin çalıştır, sesi dinle.",
  "Zincir gerginliğini ölçtür.",
  "Fren balatalarının kalınlığına baktır.",
  "Lastiklerin üretim yılına bak.",
  "Gidon düzken ön tekerin hizasını kontrol ettir.",
];

export const mockHistory: { name: string; date: string; risk: RiskLevel }[] = [
  { name: "Motosiklet A", date: "14 Aralık", risk: "medium" },
  { name: "Motosiklet B", date: "11 Aralık", risk: "low" },
  { name: "Scooter C", date: "9 Aralık", risk: "insufficient_evidence" },
];

export const mockComparison: {
  label: string;
  first: string;
  second: string;
}[] = [
  { label: "Kilometre", first: "24.500 km", second: "18.200 km" },
  { label: "İlan fiyatı", first: "185.000 ₺", second: "210.000 ₺" },
  { label: "Fotoğraf", first: "6", second: "4" },
  { label: "Görülen bulgu", first: "3", second: "1" },
];
