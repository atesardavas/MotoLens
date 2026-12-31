import type { Metadata } from "next";

import { ReportBody } from "@/components/analysis/report-screen";
import { samplePhotos } from "@/components/home/sample-photos";
import { SignupLink } from "@/components/home/signup-link";
import { BikeDefinition } from "@/components/layout/motorcycle-drawing";
import { PageLink } from "@/components/layout/page-link";
import { PublicHero } from "@/components/layout/public-hero";
import { buttonVariants } from "@/components/ui/button";
import type { ReportPhoto } from "@/lib/analysis";
import { mockReport } from "@/mocks/data";

export const metadata: Metadata = {
  title: "Örnek rapor",
  description:
    "Uydurma verilerle hazırlanmış örnek bir Motolens raporu. Gerçek bir motosiklete ait değildir.",
};

const photos: ReportPhoto[] = samplePhotos.map((_, index) => ({
  id: `ornek-${index + 1}`,
  previewUrl: null,
  fullUrl: "",
}));

export default function SampleReportPage() {
  return (
    <>
      <BikeDefinition />
      <PublicHero title="Örnek rapor">
        <p>
          Bir analizin sonunda eline geçen rapor böyle görünür. Buradaki
          motosiklet, bulgular ve değerler uydurmadır; fotoğrafların yerinde
          Motolens’in kendi çizimleri durur.
        </p>
      </PublicHero>
      <div
        data-mock
        className="stage max-w-page mx-auto grid gap-8 px-4 py-8 md:px-6 md:py-14"
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="grid gap-1">
            <h2 className="text-2xl">Örnek Motosiklet 250</h2>
            <p className="text-muted-foreground">
              2019 model, 24.500 km, 185.000 ₺. Örnek veridir.
            </p>
          </div>
          {/* Sayfanın tek birincil düğmesi sondaki "Hesap oluştur"dur. */}
          <a
            href="#kontrol-listesi"
            className={buttonVariants({ variant: "secondary" })}
          >
            Kontrol listesine git
          </a>
        </div>
        <ReportBody
          report={mockReport}
          photos={photos}
          pictures={samplePhotos}
          newAnalysisHref="/kayit"
        />
      </div>
      <section className="surface-hero">
        <div className="max-w-page mx-auto grid gap-6 px-4 py-12 md:px-6 md:py-16 lg:grid-cols-12 lg:items-center">
          <div className="grid gap-2 lg:col-span-8">
            <h2 className="text-2xl">Kendi ilanını incelet</h2>
            <p className="max-w-prose text-lg">
              Motosikletin bilgileri ve en az bir fotoğraf yeterli. Önce hangi
              fotoğrafları isteyeceğini öğrenmek istersen rehbere bak.
            </p>
            <PageLink href="/rehber" onHero>
              Alım rehberini oku
            </PageLink>
          </div>
          <div className="grid lg:col-span-4 lg:justify-items-end">
            <SignupLink />
          </div>
        </div>
      </section>
    </>
  );
}
