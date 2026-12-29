import {
  Check,
  CloudUpload,
  EyeOff,
  Info,
  MapPinOff,
  Minimize2,
  Trash2,
  X,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";

import { FindingRow } from "@/components/analysis/finding-row";
import { RiskBadge } from "@/components/analysis/risk-badge";
import { riskMeanings } from "@/components/analysis/risk-legend";
import { Alert } from "@/components/ui/alert";
import { mockFinding, mockNotAssessable } from "@/mocks/data";

import {
  ChainCloseUp,
  HalfSeenBike,
  NightRoad,
  PhotoWithoutLocation,
  StepScene,
  TireSample,
} from "./drawings";
import { SignupLink } from "./signup-link";

const CONTAINER = "max-w-page mx-auto px-4 md:px-6";

export function SampleReport() {
  return (
    <section
      className={`${CONTAINER} grid gap-8 py-14 md:gap-10 md:py-24`}
      data-mock
    >
      <div className="grid gap-3">
        <h2 className="text-2xl">Raporda ne yazar?</h2>
        <p className="max-w-prose text-lg">
          Her bulgu iki soruyu ayrı ayrı yanıtlar: sorun gerçekse ne kadar ciddi
          ve fotoğraftan ne kadar emin olunabiliyor. Altında ustaya ne soracağın
          yazar.
        </p>
      </div>
      <div className="bg-card overflow-clip rounded-lg lg:grid lg:grid-cols-12">
        <ChainCloseUp className="aspect-4/3 lg:col-span-7 lg:aspect-auto" />
        <div className="lg:col-span-5">
          <FindingRow finding={mockFinding} />
        </div>
      </div>
      <div className="border-input grid gap-4 rounded-lg border-2 border-dashed p-5 md:p-7 lg:grid-cols-12 lg:gap-8">
        <div className="grid content-center gap-1 lg:col-span-5">
          <h3 className="font-heading text-xl font-bold tracking-tight">
            Göremediği de raporda yazar
          </h3>
          <p>
            Kesik çizgi, fotoğraftan anlaşılmayan demektir. Bunları ancak bir
            usta söyleyebilir.
          </p>
        </div>
        <ul className="grid content-center gap-x-8 gap-y-2 md:grid-cols-2 lg:col-span-7">
          {mockNotAssessable.map((item) => (
            <li key={item} className="flex items-center gap-3 font-semibold">
              <EyeOff
                aria-hidden
                className="text-muted-foreground size-5 shrink-0"
              />
              {item}
            </li>
          ))}
        </ul>
      </div>
      <p className="text-muted-foreground text-sm">
        Bu bulgu örnektir, gerçek bir motosiklete ait değildir.
      </p>
    </section>
  );
}

const steps = [
  {
    scene: "listing",
    title: "Motosikletin bilgilerini gir",
    text: "Marka, model, yıl, kilometre ve ilan fiyatı yeterli.",
  },
  {
    scene: "photo",
    title: "Fotoğrafları ekle",
    text: "İlandakileri kaydet veya motosikletin yanındaysan kendin çek.",
  },
  {
    scene: "workshop",
    title: "Raporu ustaya götür",
    text: "Kontrol listesini aç, maddeleri ustayla birlikte tek tek geç.",
  },
] as const;

export function Steps() {
  return (
    <section className={`${CONTAINER} grid gap-8 py-14 md:gap-12 md:py-24`}>
      <h2 className="text-2xl">İlandan ustaya üç adım</h2>
      <ol className="grid gap-10 md:grid-cols-3 md:gap-0">
        {steps.map(({ scene, title, text }, index) => (
          <li key={title}>
            <StepScene name={scene} />
            <div className="grid grid-cols-[auto_1fr] gap-x-4 pt-5 md:pr-8">
              <span
                aria-hidden
                className="font-heading text-primary text-display font-bold"
              >
                {index + 1}
              </span>
              <div>
                <h3 className="mb-1 text-lg">
                  <span className="sr-only">{index + 1}. </span>
                  {title}
                </h3>
                <p>{text}</p>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function RiskLabels() {
  return (
    <section className="bg-muted">
      <div className={`${CONTAINER} grid gap-8 py-14 md:gap-10 md:py-24`}>
        <div className="grid gap-3 lg:grid-cols-12 lg:items-end lg:gap-8">
          <h2 className="text-2xl lg:col-span-5">
            Dört etiket, dört ayrı anlam
          </h2>
          <p className="max-w-prose lg:col-span-7">
            Raporun başında bunlardan biri durur. Lastik çizimleri farkı
            göstermek içindir; etiket, fotoğrafların tamamına bakılarak verilir.
          </p>
        </div>
        <dl className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 lg:gap-0">
          {riskMeanings.map(({ level, text }) => (
            <div
              key={level}
              className="group grid grid-cols-3 items-start gap-4 lg:grid-cols-1"
            >
              {/* Geniş ekranda dört çizim tek şerit olur. */}
              <div className="overflow-clip max-lg:rounded-md lg:group-first:rounded-l-lg lg:group-last:rounded-r-lg">
                <TireSample level={level} />
              </div>
              <div className="col-span-2 grid gap-2 lg:col-span-1 lg:pr-6">
                <dt>
                  <RiskBadge level={level} />
                </dt>
                <dd>{text}</dd>
              </div>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

const does = [
  "Fotoğrafta görünen çizik, pas ve hasar izlerini bölge bölge yazar.",
  "Her bulguda önemi ve güveni ayrı gösterir.",
  "Göremediği bölgeleri açıkça listeler.",
  "Ustaya soracaklarını madde madde hazırlar.",
];

const doesNot = [
  "Ekspertizin veya muayenenin yerini tutmaz.",
  "Frenin tuttuğunu, motorun sağlam olduğunu söylemez.",
  "Kilometrenin gerçek olduğunu onaylamaz.",
  "“Al” veya “alma” demez.",
];

type SideProps = {
  title: string;
  items: string[];
  icon: LucideIcon;
  className: string;
};

function Side({ title, items, icon: Icon, className }: SideProps) {
  return (
    <div className={`px-4 pt-6 pb-12 md:px-6 md:pb-20 ${className}`}>
      <div className="grid gap-5">
        <h2 className="text-2xl">{title}</h2>
        <ul className="grid gap-3 text-lg">
          {items.map((item) => (
            <li key={item} className="flex gap-3">
              <Icon aria-hidden className="mt-0.5 size-6 shrink-0" />
              {item}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** Ekran ikiye bölünür: solda ışıkta kalan, sağda karanlıkta kalan. */
export function Limits() {
  return (
    <section className="relative isolate overflow-clip">
      <div aria-hidden className="absolute inset-0 -z-10 grid grid-cols-2">
        <div className="bg-lamp" />
        <div className="bg-hero" />
      </div>
      <div className="mx-auto max-w-3xl px-4 pt-10 md:pt-16">
        <HalfSeenBike />
      </div>
      <div className="md:grid md:grid-cols-2">
        <Side
          title="Motolens ne yapar?"
          items={does}
          icon={Check}
          className="surface-lamp md:*:ml-auto md:*:max-w-132"
        />
        <Side
          title="Ne yapmaz?"
          items={doesNot}
          icon={X}
          className="surface-hero max-md:pt-10 md:*:max-w-132 md:pl-12"
        />
      </div>
    </section>
  );
}

const journey = [
  {
    icon: Minimize2,
    title: "Tarayıcında küçültülür",
    text: "Büyük fotoğraf, gönderilmeden önce kendi cihazında küçülür.",
  },
  {
    icon: MapPinOff,
    title: "Konum bilgisi silinir",
    text: "Fotoğrafın içindeki yer ve cihaz bilgisi, kaydedilmeden önce atılır.",
  },
  {
    icon: EyeOff,
    title: "Diğer kullanıcılara kapalı durur",
    text: "Fotoğraflarını ve raporlarını başka bir kullanıcı açamaz.",
  },
  {
    icon: CloudUpload,
    title: "Analizi başlatınca Google’a gider",
    text: "İncelemeyi Google’ın yapay zekâ servisi Gemini yapar. Google çalışanları gönderilenleri inceleyebilir; plaka, yüz veya adres görünen fotoğraf ekleme.",
  },
  {
    icon: Trash2,
    title: "Sen silince Motolens’ten kalkar",
    text: "Analizi veya hesabını sildiğinde fotoğraflar da silinir. Google’a gönderilmiş olanlar buradan silinemez.",
  },
];

export function PhotoJourney({ isClosed }: { isClosed: boolean }) {
  return (
    <section className={`${CONTAINER} grid gap-10 py-14 md:gap-14 md:py-24`}>
      <Alert
        tone="warning"
        icon={<Info className="size-5" />}
        title="Motolens ekspertiz değildir"
      >
        <p>
          Rapor yalnızca ön değerlendirmedir ve bir ustanın kontrolünün yerine
          geçmez.
          {isClosed
            ? " Analiz servisi şu an kapalı; yeni analiz başlatılamıyor."
            : null}
        </p>
      </Alert>
      <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="grid content-start gap-4 lg:col-span-5">
          <h2 className="text-2xl">Fotoğraflarına ne olur?</h2>
          <div className="max-w-md">
            <PhotoWithoutLocation />
          </div>
          <Link
            href="/gizlilik"
            prefetch={false}
            className="text-primary inline-flex min-h-11 items-center justify-self-start font-semibold underline underline-offset-4"
          >
            Gizlilik sayfasını oku
          </Link>
        </div>
        <ol className="lg:col-span-7">
          {journey.map(({ icon: Icon, title, text }) => (
            <li
              key={title}
              className="group relative grid grid-cols-[auto_1fr] gap-4 pb-8 last:pb-0 md:gap-6"
            >
              <span
                aria-hidden
                className="draw-line bg-primary absolute top-12 bottom-0 left-6 w-0.5 group-last:hidden"
              />
              <span
                aria-hidden
                className="bg-primary text-primary-foreground grid size-12 place-items-center rounded-full"
              >
                <Icon className="size-6" />
              </span>
              <div>
                <h3 className="text-lg">{title}</h3>
                <p className="max-w-prose">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const questions = [
  {
    question: "Rapor “düşük risk” derse alabilir miyim?",
    answer:
      "Tek başına buna dayanma. Düşük risk, fotoğraflarda ciddi bir iz seçilmediğini söyler; fotoğrafta görünmeyen bir arıza yine de olabilir. Almadan önce ustaya göster.",
  },
  {
    question: "Raporu kim yazıyor?",
    answer:
      "Fotoğrafları bir yapay zekâ modeli inceler. Yanılabilir: olmayan bir izi yazabilir veya var olanı kaçırabilir. Bu yüzden her bulgunun yanında ne kadar emin olunduğu yazar.",
  },
  {
    question: "Hangi fotoğrafları eklemeliyim?",
    answer:
      "Sağ yan, sol yan, ön, arka, motor bölgesi ve gösterge. Hepsi zorunlu değil. Gündüz ışığında ve yakından çekilmiş olanlar daha net sonuç verir.",
  },
  {
    question: "İlanın bağlantısını yapıştırmam yeter mi?",
    answer:
      "Hayır. Motolens ilan sayfasını açmaz ve oradan fotoğraf almaz. Bağlantıyı yalnızca kendine not olarak kaydedebilirsin; fotoğrafları senin eklemen gerekir.",
  },
  {
    question: "Scooter için de kullanılır mı?",
    answer:
      "Evet. Kayıt açarken türünü motosiklet veya scooter olarak seçersin.",
  },
  {
    question: "Ücretli mi?",
    answer:
      "Hayır. Motolens bir okul ödevidir ve ödeme almaz. Ücretsiz yapay zekâ servisi kullandığı için günlük analiz sayısı sınırlıdır.",
  },
];

export function Questions() {
  return (
    <section className="bg-card">
      <div
        className={`${CONTAINER} grid gap-6 py-14 md:py-24 lg:grid-cols-12 lg:gap-12`}
      >
        <h2 className="text-2xl lg:col-span-4">Sık sorulan sorular</h2>
        <div className="border-foreground border-t-2 lg:col-span-8">
          {questions.map(({ question, answer }) => (
            <details key={question} className="group border-input border-b">
              <summary className="flex min-h-16 list-none items-center justify-between gap-4 py-3 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                {question}
                {/* Artı, açılınca eksiye döner. */}
                <span aria-hidden className="relative size-5 shrink-0">
                  <span className="bg-primary absolute inset-x-0 top-2 h-1 rounded-sm" />
                  <span className="bg-primary absolute inset-y-0 left-2 w-1 rounded-sm transition-transform group-open:scale-y-0 motion-reduce:transition-none" />
                </span>
              </summary>
              <p className="max-w-prose pb-6">{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ClosingCall() {
  return (
    <section className="surface-hero relative isolate overflow-clip">
      <div
        className={`${CONTAINER} grid gap-6 pt-14 md:pt-20 lg:min-h-112 lg:grid-cols-12 lg:content-center lg:py-20`}
      >
        <div className="grid justify-items-start gap-5 lg:col-span-6 lg:col-start-7">
          <h2 className="text-display">Yola çıkmadan önce bir ışık tut</h2>
          <p className="max-w-prose text-lg">
            Beğendiğin ilanın fotoğraflarını hazırla. Hesap açmak ücretsizdir ve
            istediğinde silebilirsin.
          </p>
          <SignupLink />
        </div>
      </div>
      <NightRoad className="-z-10 h-56 w-full md:h-80 lg:absolute lg:inset-0 lg:h-full" />
    </section>
  );
}
