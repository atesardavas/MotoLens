import { OctagonAlert } from "lucide-react";
import type { Metadata } from "next";

import { InspectionMap, ShotMap } from "@/components/guide/drawings";
import { SignupLink } from "@/components/home/signup-link";
import { BikeDefinition } from "@/components/layout/motorcycle-drawing";
import { PageLink } from "@/components/layout/page-link";
import { PublicHero } from "@/components/layout/public-hero";

export const metadata: Metadata = {
  title: "İkinci el motosiklet alma rehberi",
  description:
    "Satıcıdan hangi fotoğraflar istenir, ne sorulur, yerinde, deneme sürüşünde ve evrakta neye bakılır?",
};

const CONTAINER = "max-w-page mx-auto px-4 md:px-6";

const contents = [
  { id: "fotograflar", label: "Fotoğraf iste" },
  { id: "sorular", label: "Satıcıya sor" },
  { id: "yerinde", label: "Yerinde bak" },
  { id: "surus", label: "Deneme sürüşü" },
  { id: "evrak", label: "Evrak ve ödeme" },
  { id: "vazgec", label: "Ne zaman vazgeçmeli?" },
];

const shots = [
  { name: "Sağ yan", text: "Egzoz, sağ grenaj ve ayak koyma yeri" },
  { name: "Sol yan", text: "Vites kolu, yan ayak ve sol taraftaki çizikler" },
  { name: "Ön", text: "Far, çatal boruları ve gidonun düz durup durmadığı" },
  { name: "Arka", text: "Arka lastiğin ortası, plakalık ve stop lambası" },
  { name: "Motor bölgesi", text: "Yakından: ıslaklık, yağ izi, eksik cıvata" },
  { name: "Gösterge", text: "Kontak açıkken: kilometre ve uyarı lambaları" },
];

const questions = [
  {
    question: "Ne zamandır sende, neden satıyorsun?",
    why: "Kısa sürede elden çıkarılan motosiklette nedeni ayrıca araştır.",
  },
  {
    question: "Düştü mü, kaza yaptı mı? Hangi parçalar değişti?",
    why: "Yanıtı fotoğraftaki çiziklerle ve hasar kaydıyla karşılaştır.",
  },
  {
    question: "Son bakım ne zaman, kaç kilometrede yapıldı?",
    why: "Fatura veya servis kaydı iste. Belge yoksa bakımı yapılmamış say.",
  },
  {
    question: "Lastikler, zincir ve akü ne zaman değişti?",
    why: "Yakında değişecek parçalar, ilan fiyatının üstüne eklenir.",
  },
  {
    question: "Ruhsat senin adına mı?",
    why: "Satışı noterde ruhsat sahibi veya yetki verdiği kişi yapar.",
  },
  {
    question: "Geldiğimde motor soğuk olabilir mi?",
    why: "Isınmış motor, zor çalışmayı ve ilk andaki sesi gizleyebilir.",
  },
];

const stops = [
  {
    name: "Motorun altı",
    text: "Yerde ve karterde taze yağ var mı? Motoru soğukken kendin çalıştır; duman ve düzensiz ses ustaya sorulur.",
  },
  {
    name: "Zincir ve dişliler",
    text: "Pas, kuruluk ve sarkma ara. Dişlerin ucu sivrilmiş veya yana yatmışsa set değişir.",
  },
  {
    name: "Lastikler",
    text: "Yanaktaki dört rakam üretim haftası ve yılıdır: 2423, 2023’ün 24. haftası demektir. Çatlak ve ortada düzleşme ara.",
  },
  {
    name: "Frenler",
    text: "Diskin kenarında belirgin bir basamak ve derin çizik olmamalı. Kol süngersi değil, sert hissettirmeli.",
  },
  {
    name: "Ön çatal",
    text: "Ön freni sıkıp gidona bastır. Parlak borularda yağ halkası kalıyorsa keçe kaçırıyor olabilir.",
  },
  {
    name: "Gidon ve kumandalar",
    text: "Gidon iki yana takılmadan dönmeli. Uçlarında, kollarda ve aynalarda sürtünme izi varsa düşmüş olabilir.",
  },
  {
    name: "Şasi",
    text: "Şasi numarasını ruhsattakiyle karşılaştır. Kaynak, taze boya veya kazınmış numara görürsen dur.",
  },
];

const rideChecks = [
  "Kalkışta ve vites geçişlerinde kaçırma, vuruntu veya kavrama kayması",
  "Düz yolda, gidonu bırakmadan, sağa veya sola çekme",
  "Frene basınca titreme, ses veya kolun yumuşaması",
  "Sürüşten sonra motorun altında yeni bir ıslaklık",
  "Farlar, sinyaller, stop lambası ve korna",
];

const papers = [
  {
    title: "Satış yalnızca noterde geçerlidir",
    text: "Noter dışında yapılan satış ve devir geçersizdir. Aranızda imzaladığınız kâğıt motosikleti senin yapmaz.",
    source: "Karayolları Trafik Kanunu, madde 20/d",
    href: "https://www.mevzuat.gov.tr/MevzuatMetin/1.5.2918.pdf",
  },
  {
    title: "Borç ve satışı engelleyen kayıt olmamalı",
    text: "Noter satıştan önce motorlu taşıtlar vergisi ve trafik cezası borcuna, satışı kısıtlayan tedbir veya kayda bakar. Yola çıkmadan satıcıdan bunları e-Devlet’te göstermesini iste.",
    source: "Karayolları Trafik Kanunu, madde 20/d",
    href: "https://www.mevzuat.gov.tr/MevzuatMetin/1.5.2918.pdf",
  },
  {
    title: "Parayı Güvenli Ödeme Sistemi ile öde",
    text: "Nakit, havale veya EFT ile yapılan ikinci el taşıt satışlarında bu sistem zorunludur. Para, satış tamamlanana kadar bekletilir; satıcıya sonra geçer.",
    source: "Ticaret Bakanlığı duyurusu",
    href: "https://ticaret.gov.tr/haberler/ticaret-bakanligi-ve-noterler-birligi-tarafindan-kurulan-guvenli-odeme-sistemi-27-eylul-2024-tarihinde-zorunlu-hale-geliyor",
  },
  {
    title: "Muayene tarihine bak",
    text: "Motosikletin ilk muayenesi üç yaşının sonunda, sonrakiler iki yılda birdir. Süresi geçmişse masrafını konuş.",
    source: "TÜVTÜRK muayene süreleri",
    href: "https://www.tuvturk.com.tr/arac-muayene-periyodlari.aspx",
  },
  {
    title: "Hasar kaydını sorgula",
    text: "Plakayı 5664’e SMS ile göndererek kayıtlı hasarları öğrenebilirsin; ücretlidir. Yalnızca sigortanın ödediği hasarlar görünür: kaydın boş olması kaza yapmadığını kanıtlamaz.",
    source: "Sigorta Bilgi ve Gözetim Merkezi",
    href: "https://www.sbm.org.tr/tr/sms-sorgulamalari",
  },
];

const redFlags = [
  "Görmeden kapora isteniyor.",
  "Şasi numarası ruhsatla tutmuyor veya okunmuyor.",
  "Satıcı ustaya göstermeye yanaşmıyor.",
  "Noter yerine “aramızda sözleşme yaparız” deniyor.",
  "Fiyat benzerlerinden çok düşük ve acele ettiriliyorsun.",
];

export default function GuidePage() {
  return (
    <>
      <BikeDefinition />
      <PublicHero
        title="İkinci el motosiklet alma rehberi"
        picture={
          <nav
            aria-label="Rehberin bölümleri"
            className="border-hero-muted max-lg:border-t-2 pb-8 md:pb-14 lg:border-l-2 lg:pl-8"
          >
            <ol className="grid max-lg:pt-3 md:max-lg:grid-cols-2">
              {contents.map(({ id, label }, index) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    className="flex min-h-11 items-center gap-4 text-lg font-semibold underline-offset-4 hover:underline"
                  >
                    <span className="text-lamp w-4 font-bold tabular-nums">
                      {index + 1}
                    </span>
                    {label}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        }
      >
        <p>
          İlk kez motosiklet veya scooter alıyorsan bu sırayla git. Her adım bir
          sonrakinden ucuzdur: en ucuz kontrol, evden çıkmadan istediğin
          fotoğraftır.
        </p>
      </PublicHero>

      <section
        id="fotograflar"
        className={`${CONTAINER} grid gap-8 py-14 md:py-20 lg:grid-cols-12 lg:gap-12`}
      >
        <div className="surface-hero self-start overflow-clip rounded-lg lg:col-span-7">
          <ShotMap />
        </div>
        <div className="grid content-start gap-4 lg:col-span-5">
          <h2 className="text-2xl">Bu altı fotoğrafı iste</h2>
          <p>
            Gündüz ışığında, yakından ve filtresiz olsun. Çizim motosikleti
            tepeden gösterir; ön tarafı sağdadır.
          </p>
          <ol className="grid">
            {shots.map(({ name, text }, index) => (
              <li key={name} className="flex gap-4 border-b py-3 last:border-0">
                <span className="text-primary w-4 text-lg font-bold">
                  {index + 1}
                </span>
                <span>
                  <span className="block font-semibold">{name}</span>
                  {text}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="sorular" className="bg-card">
        <div className={`${CONTAINER} grid gap-8 py-14 md:py-20`}>
          <h2 className="text-2xl">Gitmeden önce satıcıya sor</h2>
          <dl className="grid gap-x-12 md:grid-cols-2">
            {questions.map(({ question, why }) => (
              <div
                key={question}
                className="border-input grid content-start gap-1 border-t py-5"
              >
                <dt className="font-heading text-lg font-bold">“{question}”</dt>
                <dd>{why}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="yerinde" className="surface-hero">
        <div
          className={`${CONTAINER} grid gap-8 py-14 md:py-20 lg:grid-cols-12 lg:gap-12`}
        >
          <div className="grid content-start gap-4 lg:col-span-6">
            <h2 className="text-2xl">Yanına gidince yedi noktaya bak</h2>
            <p className="max-w-prose">
              Alttan başla, çevresinde dön. Emin olamadığın her noktayı ustaya
              göstermek için not al.
            </p>
            <InspectionMap />
          </div>
          <ol className="grid gap-5 lg:col-span-6">
            {stops.map(({ name, text }, index) => (
              <li key={name} className="flex gap-4">
                <span className="bg-lamp text-lamp-foreground grid size-8 shrink-0 place-items-center rounded-full font-bold">
                  {index + 1}
                </span>
                <div>
                  <h3 className="text-lg">{name}</h3>
                  <p>{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="surus" className="surface-lamp">
        <div
          className={`${CONTAINER} grid gap-8 py-14 md:py-20 lg:grid-cols-12 lg:gap-12`}
        >
          <div className="grid content-start gap-3 lg:col-span-5">
            <h2 className="text-2xl">Deneme sürüşünde dinle ve hisset</h2>
            <p className="text-lg font-semibold">
              Uygun sürücü belgen, kaskın ve motosikletin geçerli trafik
              sigortası yoksa sürme. Yerine ustanın veya deneyimli bir
              tanıdığının sürmesini iste.
            </p>
          </div>
          <ul className="lg:col-span-7">
            {rideChecks.map((item) => (
              <li
                key={item}
                className="border-lamp-foreground border-t py-4 text-lg last:border-b"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="evrak" className={`${CONTAINER} grid gap-8 py-14 md:py-20`}>
        <div className="grid gap-3">
          <h2 className="text-2xl">Evrak ve ödeme</h2>
          <p className="max-w-prose">
            Buradaki bilgiler 29 Aralık 2026’da resmî kaynaklarda arandı.
            Kurallar değişebilir; işlemden önce kaynağa veya notere danış.
          </p>
        </div>
        <ol className="grid">
          {papers.map(({ title, text, source, href }) => (
            <li
              key={title}
              className="border-input grid gap-2 border-t py-6 lg:grid-cols-12 lg:gap-8"
            >
              <h3 className="text-lg lg:col-span-4">{title}</h3>
              <div className="lg:col-span-8">
                <p className="max-w-prose">{text}</p>
                <a
                  href={href}
                  rel="noreferrer"
                  className="text-primary inline-flex min-h-11 items-center underline underline-offset-4"
                >
                  Kaynak: {source}
                </a>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section id="vazgec" className="bg-danger-soft">
        <div
          className={`${CONTAINER} grid gap-6 py-14 md:py-20 lg:grid-cols-12 lg:gap-12`}
        >
          <div className="grid content-start gap-3 lg:col-span-5">
            <h2 className="text-2xl">Ne zaman vazgeçmeli?</h2>
            <p>
              Bunlardan biri varsa acele etme. Başka ilan her zaman bulunur.
            </p>
          </div>
          <ul className="grid gap-3 text-lg lg:col-span-7">
            {redFlags.map((item) => (
              <li key={item} className="flex gap-3">
                <OctagonAlert
                  aria-hidden
                  className="text-danger mt-0.5 size-6 shrink-0"
                />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="surface-hero">
        <div
          className={`${CONTAINER} grid gap-6 py-12 md:py-16 lg:grid-cols-12 lg:items-center`}
        >
          <div className="grid gap-2 lg:col-span-8">
            <h2 className="text-2xl">Fotoğraflar geldi mi?</h2>
            <p className="max-w-prose text-lg">
              Motolens onlara bakıp ustaya soracaklarını yazar. Rehber de rapor
              da ekspertizin yerini tutmaz.
            </p>
            <PageLink href="/ornek-rapor" onHero>
              Önce örnek raporu gör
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
