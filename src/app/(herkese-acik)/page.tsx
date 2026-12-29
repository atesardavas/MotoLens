import { CircleCheck } from "lucide-react";

import { Features } from "@/components/home/features";
import {
  ClosingCall,
  Limits,
  PhotoJourney,
  Questions,
  RiskLabels,
  SampleReport,
  Steps,
} from "@/components/home/sections";
import { SignupLink } from "@/components/home/signup-link";
import { MotorcycleInspection } from "@/components/layout/motorcycle-drawing";
import { PageLink } from "@/components/layout/page-link";
import { PageTitle } from "@/components/layout/page-title";
import { Alert } from "@/components/ui/alert";
import { getAnalysisProvider } from "@/lib/server/ai/provider";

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
      <div className="surface-hero overflow-clip">
        <div className="max-w-page mx-auto grid gap-6 px-4 pt-4 md:px-6 md:pt-10 xl:grid-cols-12 xl:items-center xl:gap-8 xl:pt-0">
          <div className="grid gap-5 md:justify-items-start xl:col-span-6">
            <PageTitle className="text-display">
              İlan fotoğrafı neyi gösteriyor, neyi göstermiyor?
            </PageTitle>
            <p className="max-w-prose text-lg">
              Motolens, motosiklet veya scooter almadan önce ilan
              fotoğraflarındaki olası sorunları bölge bölge yazar. Göremediğini
              de açıkça söyler.
            </p>
            <div className="grid gap-x-6 gap-y-1 md:flex md:items-center">
              <SignupLink />
              <PageLink href="/ornek-rapor" onHero>
                Örnek raporu gez
              </PageLink>
            </div>
          </div>
          {/* Sahne ekranın kenarından başlar; motosiklet dışarıdan gelir. */}
          <div className="-mx-4 md:mx-0 xl:col-span-6 xl:-mr-10">
            <MotorcycleInspection />
          </div>
        </div>
        {/* Garajın zemini: çizimdeki işaretlerin açıklaması */}
        <div className="bg-hero-deep">
          <div className="max-w-page mx-auto grid gap-8 px-4 py-8 md:grid-cols-8 md:px-6 md:py-10">
            <section className="md:col-span-5">
              <h2 className="border-hero-muted mb-4 border-b-2 pb-2 text-lg">
                Fotoğrafta bakılanlar
              </h2>
              <ol className="grid gap-x-6 gap-y-3 md:grid-cols-2 xl:grid-cols-3">
                {visibleAreas.map((area, index) => (
                  <li key={area} className="flex items-center gap-3">
                    <Mark label={String(index + 1)} />
                    {area}
                  </li>
                ))}
              </ol>
            </section>
            <section className="md:col-span-3">
              <h2 className="border-hero-muted mb-4 border-b-2 border-dashed pb-2 text-lg">
                Fotoğraftan anlaşılmayanlar
              </h2>
              <ul className="grid gap-x-6 gap-y-3 xl:grid-cols-2">
                {unseenAreas.map(({ mark, text }) => (
                  <li key={mark} className="flex items-center gap-3">
                    <Mark label={mark} />
                    {text}
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </div>

      <SampleReport />
      <Features />
      <Steps />
      <RiskLabels />
      <Limits />
      <PhotoJourney isClosed={!getAnalysisProvider()} />
      <Questions />
      <ClosingCall />
    </>
  );
}

/** Çizimdeki işaretin aynısı */
function Mark({ label }: { label: string }) {
  return (
    <span className="bg-lamp text-lamp-foreground grid size-7 shrink-0 place-items-center rounded-full font-bold">
      {label}
    </span>
  );
}
