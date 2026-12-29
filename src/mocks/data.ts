/**
 * MOCK — uydurma örnek veri. Gerçek kişi, araç, ilan veya marka içermez.
 * Yalnızca ana sayfada ve /ornek-rapor sayfasında kullanılır; ikisinde de örnek olduğu yazar.
 */
import type { AnalysisReport, Finding, RiskLevel } from "@/lib/analysis";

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

/** Baştan sona örnek rapor. Fotoğraf sırası: components/home/sample-photos.tsx */
export const mockReport: AnalysisReport = {
  motorcycleVisible: true,
  summary:
    "Genel görünüm derli toplu. Zincirde pas rengi, depoda bir çizik ve arka lastiğin ortasında düzleşme seçiliyor. Motorun altındaki koyu iz fotoğraftan anlaşılamıyor. Almadan önce bu dört bölgeyi kontrol ettir.",
  overallRisk: "medium",
  evidenceQuality: "limited",
  findings: [
    mockFinding,
    {
      title: "Ortası düzleşmiş diş",
      location: "Arka lastik",
      description:
        "Lastiğin orta şeridinde kanallar kenarlara göre daha sığ görünüyor. Uzun yol kullanımı böyle bir iz bırakabilir.",
      severity: "medium",
      confidence: "medium",
      photoIndex: 3,
      recommendedCheck:
        "Diş derinliğini ölçtür, yanaktaki üretim haftasına ve yılına bak.",
    },
    {
      title: "Motorun altında koyu iz",
      location: "Motor bölgesi",
      description:
        "Karterin altında koyu bir leke seçiliyor. Yağ, su veya gölge olabilir; fotoğraf ayırt etmeye yetmiyor.",
      severity: "high",
      confidence: "low",
      photoIndex: 4,
      recommendedCheck:
        "Motoru sildirip çalıştır, birkaç dakika sonra yeniden ıslanıyor mu bak.",
    },
    {
      title: "Boyada çizik",
      location: "Yakıt deposu, sağ yan",
      description:
        "Deponun yanında uzun bir çizik görünüyor. Yalnızca boyada olabilir; ezik seçilmiyor.",
      severity: "low",
      confidence: "high",
      photoIndex: 1,
      recommendedCheck:
        "Nasıl olduğunu sor. Aynı taraftaki ayak koyma yeri ve gidon ucunda sürtünme izi ara.",
    },
  ],
  notAssessable: [
    ...mockNotAssessable,
    "Sol taraf (fotoğrafı yok)",
    "Göstergedeki uyarı lambaları (fotoğraf karanlık)",
  ],
  buyerChecklist: [
    "Soğuk motoru kendin çalıştır, sesi ve egzoz dumanını izle.",
    "Zincir gerginliğini ve dişli uçlarını ölçtür.",
    "Lastiklerin diş derinliğine ve üretim yılına bak.",
    "Motorun altındaki izin ne olduğunu ustaya baktır.",
    "Fren disklerinin ve balatalarının kalınlığını ölçtür.",
    "Sol taraftan ve göstergeden net fotoğraf iste.",
    "Şasi numarasını ruhsattakiyle karşılaştır.",
  ],
};
