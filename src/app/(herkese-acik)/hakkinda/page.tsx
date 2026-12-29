import type { Metadata } from "next";

import { NightRoad } from "@/components/home/drawings";
import { BikeDefinition } from "@/components/layout/motorcycle-drawing";
import { PageLink } from "@/components/layout/page-link";
import { PublicHero } from "@/components/layout/public-hero";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Hakkında",
  description:
    "Motolens nedir, nasıl çalışır, hangi teknolojilerle yapıldı ve sınırları neler? Bir okul ödevidir.",
};

const CONTAINER = "max-w-page mx-auto px-4 md:px-6";

const flow = [
  {
    place: "Tarayıcın",
    text: "Fotoğrafı küçültür ve tek tek gönderir.",
  },
  {
    place: "Motolens sunucusu",
    text: "Senin hesabın mı diye bakar, dosyanın gerçekten fotoğraf olduğunu denetler, konum bilgisini siler.",
  },
  {
    place: "Veritabanı",
    text: "Kaydı ve fotoğrafı saklar. Her kullanıcı yalnızca kendi kayıtlarını okuyabilir.",
  },
  {
    place: "Yapay zekâ servisi",
    text: "Fotoğraflara bakar ve bulguları belirli bir kalıpta yazar.",
  },
  {
    place: "Raporun",
    text: "Yanıt kalıba uymuyorsa gösterilmez, hata yazılır. Uyuyorsa rapor açılır.",
  },
];

const technologies = [
  { name: "Next.js ve React", role: "Sayfalar ve sunucu tarafı" },
  { name: "TypeScript", role: "Yazım hatalarını erken yakalayan dil" },
  { name: "Tailwind CSS", role: "Renk, yazı ve boşluk düzeni" },
  { name: "Supabase", role: "Hesaplar, veritabanı ve fotoğraf deposu" },
  { name: "Google Gemini", role: "Fotoğrafları inceleyen yapay zekâ modeli" },
  { name: "Vercel", role: "Uygulamanın yayınlandığı sunucu" },
  { name: "Vitest ve Playwright", role: "Otomatik testler" },
  { name: "Claude Code", role: "Kodu yazarken kullanılan yapay zekâ aracı" },
];

const limits = [
  "Yalnızca fotoğrafta görüneni değerlendirir; motorun içi, frenin gücü, şasinin doğruluğu ve kilometrenin gerçekliği anlaşılmaz.",
  "Yapay zekâ yanılabilir. Olmayan bir iz yazabilir, olanı kaçırabilir.",
  "Rapor ekspertiz veya muayene değildir; satın alma tavsiyesi vermez.",
  "Ücretsiz servisler kullanıldığı için günlük analiz sayısı sınırlıdır ve analiz bazen kapalı olabilir.",
];

export default function AboutPage() {
  return (
    <>
      <BikeDefinition />
      <div className="surface-hero">
        <PublicHero title="Motolens hakkında">
          <p>
            Motolens, ikinci el motosiklet veya scooter alacak kişiye ilan
            fotoğraflarını okumada yardım eden bir web uygulamasıdır. Bir okul
            ödevi olarak yapıldı; ticari bir ürün değildir.
          </p>
        </PublicHero>
        <NightRoad className="block h-48 w-full md:aspect-24/7 md:h-auto" />
      </div>

      <section
        className={`${CONTAINER} grid gap-4 py-14 md:py-20 lg:grid-cols-12 lg:gap-12`}
      >
        <h2 className="text-2xl lg:col-span-5">
          Neden bir “göremediklerim” listesi var?
        </h2>
        <div className="grid max-w-prose gap-4 text-lg lg:col-span-7">
          <p>
            İlk motosikletini alan biri, ilandaki fotoğraflara bakıp neyi
            kaçırdığını bilemez. Motolens görünen izleri yazar; asıl farkı,
            fotoğraftan anlaşılamayanları da aynı açıklıkla söylemesidir.
          </p>
          <p>
            Sonunda bir puan veya “al” kararı yoktur. Eline, ustaya götüreceğin
            bir kontrol listesi geçer.
          </p>
          <PageLink href="/ornek-rapor">Örnek raporu gör</PageLink>
        </div>
      </section>

      <section className="bg-card">
        <div className={`${CONTAINER} grid gap-8 py-14 md:py-20`}>
          <h2 className="text-2xl">Bir fotoğraf rapora nasıl dönüşür?</h2>
          <ol className="grid lg:grid-cols-5">
            {flow.map(({ place, text }, index) => (
              <li
                key={place}
                className="border-primary relative border-l-4 pb-8 pl-6 last:pb-0 lg:border-t-4 lg:border-l-0 lg:pt-6 lg:pr-6 lg:pb-0 lg:pl-0"
              >
                <span className="text-primary font-heading block text-xl font-bold">
                  {index + 1}
                </span>
                <h3 className="text-lg">{place}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
          <PageLink href="/gizlilik">Hangi bilgi nerede durur?</PageLink>
        </div>
      </section>

      <section
        className={`${CONTAINER} grid gap-8 py-14 md:py-20 lg:grid-cols-12 lg:gap-12`}
      >
        <div className="grid content-start gap-3 lg:col-span-4">
          <h2 className="text-2xl">Neyle yapıldı?</h2>
          <p>
            Çizimlerin tamamı bu proje için sıfırdan hazırlandı; hazır fotoğraf
            veya başka bir ürünün görseli kullanılmadı.
          </p>
        </div>
        <dl className="border-foreground border-t-2 lg:col-span-8">
          {technologies.map(({ name, role }) => (
            <div
              key={name}
              className="grid border-b py-3 md:grid-cols-2 md:gap-6"
            >
              <dt className="font-semibold">{name}</dt>
              <dd>{role}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={`${CONTAINER} pb-14 md:pb-20`}>
        <Card tone="unseen" className="grid gap-6 lg:grid-cols-12 lg:gap-12">
          <h2 className="text-2xl lg:col-span-4">Sınırları</h2>
          <ul className="grid max-w-prose list-disc gap-3 pl-5 lg:col-span-8">
            {limits.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Card>
      </section>
    </>
  );
}
