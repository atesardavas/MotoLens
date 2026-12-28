import { CircleCheck, Info } from "lucide-react";
import Link from "next/link";

import { FindingRow } from "@/components/analysis/finding-row";
import { MotorcycleDrawing } from "@/components/layout/motorcycle-drawing";
import { PageTitle } from "@/components/layout/page-title";
import { Alert } from "@/components/ui/alert";
import { getAnalysisProvider } from "@/lib/server/ai/provider";
import { mockFinding } from "@/mocks/data";

// Numara ve harfler çizimdeki işaretlerle aynıdır.
const visibleAreas = [
  "Gidon, ayna ve far",
  "Depo ve grenaj",
  "Lastik ve jantlar",
  "Zincir ve dişli",
  "Egzoz",
];

const unseenAreas = [
  { mark: "A", text: "Motorun içi" },
  { mark: "B", text: "Fren gücü ve ABS" },
  { mark: "C", text: "Şasi doğruluğu" },
];

const steps = [
  {
    title: "Motosikletin bilgilerini gir",
    text: "Marka, model, yıl, kilometre ve ilan fiyatı yeterli.",
  },
  {
    title: "Fotoğrafları ekle",
    text: "En fazla 6 fotoğraf. Fotoğrafların diğer kullanıcılara gösterilmez.",
  },
  {
    title: "Raporu ustaya götür",
    text: "Rapor, satın almadan önce neyi kontrol ettireceğini madde madde yazar.",
  },
];

export default async function HomePage({ searchParams }: PageProps<"/">) {
  const { bildirim } = await searchParams;
  return (
    <>
      {bildirim === "hesap-silindi" ? (
        <div className="max-w-page mx-auto px-4 py-4 md:px-6">
          <Alert
            tone="success"
            live="status"
            icon={<CircleCheck className="size-5" />}
            title="Hesabın silindi"
          >
            <p>
              Motosiklet kayıtların, raporların ve fotoğrafların da silindi.
            </p>
          </Alert>
        </div>
      ) : null}
      <div className="surface-hero">
        <div className="max-w-page mx-auto grid gap-8 px-4 py-10 md:px-6 md:py-14 xl:grid-cols-12 xl:items-center xl:gap-12">
          <div className="grid justify-items-start gap-5 xl:col-span-5">
            <PageTitle className="text-display">
              İlan fotoğrafı neyi gösteriyor, neyi göstermiyor?
            </PageTitle>
            <p className="max-w-prose text-lg">
              Motolens, motosiklet veya scooter almadan önce ilan
              fotoğraflarındaki olası sorunları bölge bölge yazar. Göremediğini
              de açıkça söyler.
            </p>
            <Link
              href="/kayit"
              className="bg-hero-foreground text-hero hover:bg-hero-muted inline-flex min-h-12 items-center rounded-md px-6 text-lg font-semibold transition-colors motion-reduce:transition-none"
            >
              Hesap oluştur
            </Link>
          </div>

          <div className="grid gap-6 xl:col-span-7">
            <MotorcycleDrawing className="h-auto w-full" />
            <div className="grid gap-6 md:grid-cols-2">
              <section>
                <h2 className="border-hero-muted mb-2 border-b-2 pb-2 text-lg">
                  Fotoğrafta bakılanlar
                </h2>
                <ol className="grid gap-1">
                  {visibleAreas.map((area, index) => (
                    <li key={area} className="flex gap-3">
                      <span className="w-4 font-semibold">{index + 1}</span>
                      {area}
                    </li>
                  ))}
                </ol>
              </section>
              <section>
                <h2 className="border-hero-muted mb-2 border-b-2 border-dashed pb-2 text-lg">
                  Fotoğraftan anlaşılmayanlar
                </h2>
                <ul className="grid gap-1">
                  {unseenAreas.map(({ mark, text }) => (
                    <li key={mark} className="flex gap-3">
                      <span className="w-4 font-semibold">{mark}</span>
                      {text}
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-page mx-auto grid gap-12 px-4 py-12 md:gap-16 md:px-6 md:py-16">
        <section className="grid gap-6 xl:grid-cols-12 xl:gap-12">
          <div className="grid content-start gap-3 xl:col-span-4">
            <h2 className="text-2xl">Rapordaki bir satır</h2>
            <p className="max-w-prose">
              Her bulguda iki ayrı soru yanıtlanır: sorun gerçekse ne kadar
              ciddi ve fotoğraftan ne kadar emin olunabiliyor. Yanında ustaya ne
              soracağın yazar.
            </p>
            <p className="text-muted-foreground text-sm">
              Örnek veridir (mock), gerçek bir motosiklete ait değildir.
            </p>
          </div>
          <div
            data-mock
            className="bg-card h-fit rounded-lg border xl:col-span-8"
          >
            <FindingRow finding={mockFinding} />
          </div>
        </section>

        <section className="grid gap-6">
          <h2 className="text-2xl">Nasıl çalışır?</h2>
          <ol className="grid gap-6 md:grid-cols-3 md:gap-8">
            {steps.map((step, index) => (
              <li key={step.title} className="border-primary border-t-2 pt-4">
                <h3 className="mb-1 text-lg">
                  {index + 1}. {step.title}
                </h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <Alert
          tone="warning"
          icon={<Info className="size-5" />}
          title="Motolens ekspertiz değildir"
        >
          <p>
            Rapor yalnızca ön değerlendirmedir ve bir ustanın kontrolünün yerine
            geçmez.
            {getAnalysisProvider()
              ? null
              : " Analiz servisi şu an kapalı; yeni analiz başlatılamıyor."}
          </p>
        </Alert>
      </div>
    </>
  );
}
