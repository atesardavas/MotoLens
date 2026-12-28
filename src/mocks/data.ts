/**
 * MOCK — uydurma örnek veri. Gerçek kişi, araç, ilan veya marka içermez.
 * Üretim akışına bağlanmaz; FAZ-09'da gerçek veriyle değişir.
 */
import type {
  AnalysisListItem,
  AnalysisReport,
  ReportPhoto,
} from "@/lib/analysis";

export const mockAnalyses: AnalysisListItem[] = [
  {
    id: "ornek-bekleyen",
    motorcycleName: "Örnek Scooter S125",
    createdAt: "2026-12-21T09:20:00Z",
    status: "processing",
  },
  {
    id: "ornek-rapor",
    motorcycleName: "Örnek Marka N250",
    createdAt: "2026-12-20T14:05:00Z",
    status: "completed",
    overallRisk: "medium",
  },
  {
    id: "ornek-hatali",
    motorcycleName: "Örnek Marka N250",
    createdAt: "2026-12-18T17:40:00Z",
    status: "failed",
  },
];

const notAssessable = [
  "Motorun iç mekanik durumu",
  "Fren ve ABS performansı",
  "Şasi doğruluğu",
  "Kilometre bilgisinin gerçekliği",
];

const buyerChecklist = [
  "Bağımsız bir motosiklet ustasına fiziksel kontrol yaptır.",
  "Şasi ve motor numarasını ruhsatla karşılaştır.",
  "Motoru soğukken çalıştırıp sesini ve dumanını kontrol ettir.",
  "Zinciri, dişlileri ve lastik diş derinliğini yakından incelet.",
];

/** Fotoğraf yerine uygulamanın simgesi görünür; büyütülemez. */
export const mockPhotos: ReportPhoto[] = [1, 2, 3, 4].map((number) => ({
  id: `ornek-${number}`,
  previewUrl: "/icon.svg",
  fullUrl: null,
}));

export const mockReport: AnalysisReport = {
  motorcycleVisible: true,
  summary:
    "Sağ grenajda çizik olabilecek bir iz ve zincirde pas rengi görülüyor. Fotoğraflar mekanik durumu değerlendirmek için yeterli değil.",
  overallRisk: "medium",
  evidenceQuality: "limited",
  findings: [
    {
      title: "Olası çizik",
      location: "Sağ yan grenaj",
      description:
        "Bu bölümde yüzey boyunca uzanan bir iz var. Çizik mi, ışık yansıması mı olduğu kesin değil.",
      severity: "low",
      confidence: "medium",
      photoIndex: 1,
      recommendedCheck:
        "Parçaya gün ışığında yakından bak; boya ve plastik bütünlüğünü kontrol ettir.",
    },
    {
      title: "Pas rengi ve kuruluk",
      location: "Zincir ve arka dişli",
      description:
        "Zincir baklalarında turuncuya dönen bir renk seçiliyor. Yağlama yapılmamış olabilir.",
      severity: "medium",
      confidence: "high",
      photoIndex: 2,
      recommendedCheck:
        "Zincir gerginliğini ve dişli uçlarının aşınmasını ustaya ölçtür.",
    },
    {
      title: "Lastik yanağında koyu çizgi",
      location: "Ön lastik",
      description:
        "Lastiğin yanağında ince bir çizgi var. Fotoğraf uzaktan çekildiği için çatlak olup olmadığı seçilemiyor.",
      severity: "unknown",
      confidence: "low",
      photoIndex: 0,
      recommendedCheck:
        "Lastik yanağını elle kontrol et ve üretim tarihini oku.",
    },
  ],
  notAssessable,
  buyerChecklist,
};

export const mockReportWithoutFindings: AnalysisReport = {
  motorcycleVisible: true,
  summary: "Yüklenen fotoğraflarda dikkat çeken bir iz seçilemedi.",
  overallRisk: "low",
  evidenceQuality: "good",
  findings: [],
  notAssessable,
  buyerChecklist,
};

export const mockInsufficientReport: AnalysisReport = {
  motorcycleVisible: true,
  summary:
    "Fotoğraflar karanlık ve uzaktan çekilmiş. Motosikletin durumu hakkında bir şey söylemek mümkün değil.",
  overallRisk: "insufficient_evidence",
  evidenceQuality: "poor",
  findings: [],
  notAssessable: [
    "Gövde, grenaj ve boya durumu",
    "Lastik ve jantlar",
    ...notAssessable,
  ],
  buyerChecklist,
};
