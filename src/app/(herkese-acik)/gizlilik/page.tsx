import type { Metadata } from "next";
import Link from "next/link";

import { PageTitle } from "@/components/layout/page-title";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Gizlilik" };

const sections = [
  {
    title: "Hangi bilgilerin saklanır?",
    items: [
      "E-posta adresin, kayıt ve son giriş tarihin, istersen görünen adın. Şifren okunabilir biçimde saklanmaz.",
      "Eklediğin motosiklet bilgileri, notların ve ilan bağlantısı.",
      "Yüklediğin fotoğraflar ve analiz raporların. Fotoğraftaki konum bilgisi (EXIF/GPS) kaydedilmeden önce silinir.",
      "Kötüye kullanımı önleyen deneme sayaçları. E-postan, kimliğin ve IP adresin sayaca açık yazılmaz; yalnızca geri okunamayan özeti tutulur.",
      "Oturumunun açık kalması için zorunlu çerezler. Reklam veya takip çerezi yoktur.",
    ],
  },
  {
    title: "Kim görebilir?",
    items: [
      "Diğer kullanıcılar kayıtlarını, fotoğraflarını ve raporlarını göremez.",
      "Uygulamanın yöneticisi yönetim panelinde e-posta adresini, kayıt ve son giriş tarihini, kaç motosiklet ve analizin olduğunu ve hesabının durumunu görür. Fotoğrafların, raporların, notların ve motosikletlerinin adı panelde görünmez.",
      "Yönetici hesabını kapatabilir ve yeniden açabilir. Kapatılan hesaba giriş yapılamaz; kayıtların silinmez.",
      "Veriler, uygulamanın çalıştığı servislerde durur: Supabase (veritabanı ve fotoğraflar, İrlanda) ve Vercel (uygulama sunucusu, İrlanda). Projenin sahibi bu servislerin yöneticisidir ve verilere teknik olarak erişebilir.",
    ],
  },
  {
    title: "Fotoğrafların ne zaman yurt dışına gider?",
    items: [
      "Fotoğraf, yüklediğin anda Vercel’in İrlanda’daki sunucusundan geçer ve İrlanda’daki Supabase’e kaydedilir.",
      "“Analizi başlat” dediğinde fotoğrafların ve motosikletin bilgileri (notun hariç) Google’ın yapay zekâ servisi Gemini’ye gönderilir. Ücretsiz sürüm kullanıldığı için Google çalışanları gönderilenleri inceleyebilir.",
      "Bu yüzden plaka, yüz veya adres görünen fotoğraf ekleme.",
    ],
  },
  {
    title: "Nasıl silersin?",
    items: [
      "Analizi geçmişten, motosikleti kendi sayfasından, hesabını Profil sayfasından silebilirsin. Fotoğraflar da silinir ve geri getirilemez.",
      "Sen silene kadar kayıtların durur; otomatik silme süresi yoktur.",
      "Deneme sayaçları hesapla birlikte silinmez. En geç 1 günde süresi dolar, süresi dolanlar uygulama kullanıldıkça temizlenir.",
      "Google’a gönderilmiş fotoğraflar buradan silinemez; onlar için Google’ın koşulları geçerlidir.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <>
      <div className="surface-hero">
        <div className="max-w-page mx-auto grid gap-3 px-4 pt-4 pb-8 md:px-6 md:pt-10 md:pb-14">
          <PageTitle>Gizlilik</PageTitle>
          <p className="max-w-prose">
            Motolens bir okul ödevidir ve yalnızca deneme amacıyla yayındadır.
            Bu sayfa, uygulamanın bilgilerinle ne yaptığını anlatır; hukuki bir
            aydınlatma metni değildir ve uzman görüşü alınmamıştır.
          </p>
        </div>
      </div>
      <div className="max-w-page mx-auto grid justify-items-start gap-8 px-4 py-8 md:px-6 md:py-14">
        {sections.map(({ title, items }) => (
          <section key={title} className="grid gap-3">
            <h2 className="text-xl">{title}</h2>
            <ul className="grid max-w-prose list-disc gap-2 pl-5">
              {items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
        <Link href="/" className={buttonVariants()}>
          Ana sayfaya dön
        </Link>
      </div>
    </>
  );
}
