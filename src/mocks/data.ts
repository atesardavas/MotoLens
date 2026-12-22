/**
 * MOCK — uydurma örnek veri. Gerçek kişi, araç, ilan veya marka içermez.
 * Üretim akışına bağlanmaz; FAZ-05, 07, 08 ve 09'da gerçek veriyle değişir.
 */
import type {
  AnalysisListItem,
  AnalysisReport,
  Motorcycle,
} from "@/lib/analysis";

export const mockMotorcycles: Motorcycle[] = [
  {
    id: "ornek-n250",
    name: "Örnek Marka N250",
    modelYear: 2019,
    mileageKm: 24500,
    askingPrice: 185000,
  },
  {
    id: "ornek-s125",
    name: "Örnek Scooter S125",
    modelYear: 2021,
    mileageKm: 12500,
    askingPrice: 92000,
  },
];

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

export const mockPhotoCount = 4;

export const mockReport: AnalysisReport = {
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
  summary: "Yüklenen fotoğraflarda dikkat çeken bir iz seçilemedi.",
  overallRisk: "low",
  evidenceQuality: "good",
  findings: [],
  notAssessable,
  buyerChecklist,
};

export const mockInsufficientReport: AnalysisReport = {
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
