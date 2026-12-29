# MOTOLENS — Claude ile Proje Planlama Paketi

> **Ödev türü:** Yazılım projesi yol haritası ve geliştirme kuralları  
> **Proje:** Motolens — motosiklet ve scooter satın alma karar destek platformu  
> **Belge sürümü:** 1.9 · **Hazırlanma tarihi:** 02.11.2026 · **Son güncelleme:** 29.12.2026 (FAZ-12: karşılaştırma, FAZ-13: tasarım, son kontrol, FAZ-14: yönetici paneli)  
> **Durum:** Hesap, motosiklet kaydı, fotoğraf yükleme, yapay zekâ analizi, rapor, geçmiş, silme, iki motosikleti karşılaştırma ve "Far ışığı" tasarımı tamamlandı. Uygulama yayında. Güncel durum: `FAZ-DURUMU.md`  
> **GitHub:** https://github.com/atesardavas/motolens · **Canlı demo:** https://motolens-gilt.vercel.app

**Uygulama nasıl kullanılır?** [Kullanım Kılavuzu](KULLANIM_KILAVUZU.md)

## Proje Künyesi

T.C. Bartın Üniversitesi · Bartın Meslek Yüksekokulu · Elektronik ve Otomasyon Bölümü  
2026 – 2027 Eğitim-Öğretim Yılı · Final Proje Dosyası

| Proje Künye Alanı | Proje Bilgileri |
|---|---|
| Projenin Adı | Motolens |
| Projenin Konusu ve Amacı | İkinci el motosiklet ve scooter fotoğraflarını yapay zekâ ile inceleyip görülebilen olası sorunları, belirsizlikleri ve ustaya kontrol ettirilecek noktaları raporlamak. Karar desteğidir, ekspertiz değildir. |
| Kullanılan Temel Teknolojiler | Next.js 16, React 19, TypeScript 6, Tailwind CSS 4, Supabase (PostgreSQL, Auth, Storage), Google Gemini, Vercel, Vitest, Playwright, Claude Code |
| Canlı Sunucu (Demo) URL | https://motolens-gilt.vercel.app |
| GitHub Kaynak Kod Linki | https://github.com/atesardavas/motolens |
| Öğrencinin Adı Soyadı | Basılı kapak sayfasında |
| Öğrenci Numarası / Program | Basılı kapak sayfasında |
| Dersin Adı ve Kodu | Basılı kapak sayfasında |
| Danışman Öğretim Elemanı | Öğr. Gör. Celal DEMİR |
| Teslim Tarihi | 05.01.2027 |

## 1. Bu paket ne içeriyor?

Bu paket, **Claude Code** ile aşama aşama geliştirilecek Motolens projesinin planlama belgelerini içerir. Projede başka bir AI kod aracı kullanılmaz. Her geliştirme fazı ayrı bir Markdown dosyasındadır. AI kural dosyaları `CLAUDE.md` ve `.claude/rules/` klasöründe, oturum başlatma ve denetim promptları `prompts/` klasöründedir.

```text
Motolens/
├── README.md
├── .gitignore
├── CLAUDE.md
├── PROJE_BILGISI.md
├── PROJE_MAKALESI.md                    (proje makalesi — B aşaması)
├── KULLANIM_KILAVUZU.md                 (uygulamanın kullanım kılavuzu)
├── ROADMAP.md
├── FAZ-DURUMU.md                        (fazların güncel durumu)
├── TEKNOLOJI_KARARLARI.md
├── VERI_MODELI_TASLAGI.md
├── AI_ANALIZ_CIKTISI.md
├── package.json, package-lock.json      (paketler ve komutlar)
├── next.config.ts, tsconfig.json, …     (araç ayarları)
├── .env.example                         (yalnızca değişken adları)
├── .github/workflows/ci.yml             (otomatik kontroller)
├── src/
│   ├── app/                             (sayfalar)
│   ├── components/ui/                   (ortak bileşenler)
│   └── lib/                             (yardımcı kod; server/ yalnızca sunucu)
├── supabase/migrations/                 (veritabanını kuran SQL dosyaları)
├── tests/
│   ├── unit/                            (Vitest)
│   ├── db/                              (RLS ve Storage testleri)
│   └── e2e/                             (Playwright)
├── .claude/
│   └── rules/
│       ├── 00-core.md                       (4 ilke öncelik sırası)
│       ├── 01-security.md                   (i) Güvenlik
│       ├── 02-architecture.md
│       ├── 03-ux-accessibility.md           (iii) UX ve erişilebilirlik
│       ├── 04-backend-data.md
│       ├── 05-testing-quality.md
│       ├── 06-performance.md                (ii) Performans ve hız
│       ├── 07-frontend-design-quality.md    (iv) Front-end tasarım kalitesi
│       └── 08-git-workflow.md               Git/GitHub çalışma düzeni (C-e)
├── roadmap/
│   ├── FAZ-00-proje-analizi-ve-mimari.md
│   ├── FAZ-01-proje-kurulumu-ve-temel-altyapi.md
│   ├── FAZ-02-ui-ux-ve-tasarim-sistemi.md
│   ├── FAZ-03-veritabani-ve-guvenlik-temeli.md
│   ├── FAZ-04-kimlik-dogrulama-ve-profil.md
│   ├── FAZ-05-motosiklet-kayit-yonetimi.md
│   ├── FAZ-06-fotograf-yukleme-ve-depolama.md
│   ├── FAZ-07-yapay-zeka-analiz-servisi.md
│   ├── FAZ-08-analiz-raporu-ve-risk-gosterimi.md
│   ├── FAZ-09-analiz-gecmisi-ve-detay.md
│   ├── FAZ-10-test-performans-ve-guvenlik-denetimi.md
│   ├── FAZ-11-yayinlama-ve-pwa.md
│   ├── FAZ-12-karsilastirma-topluluk-ve-piyasa.md
│   ├── FAZ-13-tasarim-ve-hareket.md
│   └── FAZ-14-yonetici-paneli.md
├── prompts/
│   ├── CLAUDE-ILK-PROJE-ANALIZI.md
│   ├── CLAUDE-FAZ-DENETIMI.md
│   ├── CLAUDE-KOD-INCELEME.md
│   ├── CLAUDE-SONRAKI-FAZA-GECIS.md
│   └── YENI-SOHBET-BASLANGIC.md
└── docs/
    ├── DORT_TEMEL_ILKE.md               (4 temel ilke — ana belge)
    ├── MIMARI_OZET.md                   (parçalar, durum modeli)
    ├── TEHDIT_MODELI.md                 (tehditler, erişim tabloları)
    ├── EKRANLAR_VE_AKISLAR.md           (route listesi, kullanıcı akışları)
    ├── KARAR_KAYITLARI.md               (kabul edilen kararlar)
    ├── ACIK_KARARLAR.md                 (bekleyen kararlar)
    ├── OKUL_SARTLARI.md                 (D, E, F kanıt planı)
    ├── DEGISIKLIK_KAYDI.md
    ├── KABUL-VE-TEST-STANDARTLARI.md
    ├── KAYNAKLAR-VE-REFERANSLAR.md
    ├── MUSTERI_IHTIYACLARI_VE_VARSAYIMLAR.md
    ├── PERFORMANS_VE_UX_HEDEFLERI.md    (hedefler ve ölçüm kayıtları)
    ├── KIMLIK_DOGRULAMA.md              (oturum, e-posta ve panel ayarları)
    ├── TEST_RAPORU.md                   (test sonuçları)
    ├── SON_KONTROL_RAPORU.md            (senaryo, arayüz ve güvenlik kontrolü)
    ├── YAYINLAMA.md                     (yayın ayarları, kontrol listesi, geri alma)
    ├── VERITABANI.md                    (tablolar ve erişim kuralları)
    └── UI_UX_NOTES.md                   (shadcn/ui kurulum kaydı)
```

## 2. Claude ile çalışma düzeni

Projenin planlaması, kodlaması, testi ve denetimi **Claude Code** ile yapılır. Claude Code proje klasöründeki `CLAUDE.md` ve `.claude/rules/` dosyalarını her oturumda otomatik okur. `paths` alanı olan kurallar yalnızca eşleşen dosyalarla çalışırken yüklenir; bu da bağlamı küçük tutar.

| Oturum türü | Claude ne yapar? | Ne zaman? |
|---|---|---|
| **Uygulama oturumu** | Yalnızca aktif fazın kodunu yazar, testleri çalıştırır, commit atar, 4 ilke raporu verir | Her fazın başında, yeni ve temiz bir oturumda |
| **Denetim oturumu** | Kod yazmaz; değişiklikleri kabul kriterleri ve 4 ilkeye göre denetler, `BLOKE` / `GEÇİŞE HAZIR` kararı verir | Uygulama bittikten sonra, **ayrı** temiz bir oturumda |

Denetimin ayrı oturumda yapılmasının nedeni, kodu yazan oturumun kendi işini notlamamasıdır. Mimari bir karar değişirse `TEKNOLOJI_KARARLARI.md` veya ilgili belge güncellenir; aynı karar her oturumda yeniden tartışılmaz.

## 3. Şu an ne yapmalısın?

1. ZIP'i bilgisayarına çıkar ve klasörü proje klasörün olarak kullan (`Motolens`).
2. Projeyi GitHub'a yükle (Final Proje Dosyası C-e).
3. Claude Code'u bu klasörde aç. `CLAUDE.md` ve `.claude/rules/` kurallarının yüklendiğini `/memory` komutuyla kontrol et.
4. İlk oturumda `prompts/CLAUDE-ILK-PROJE-ANALIZI.md` ile planı denetlet. Bu aşamada kod yazdırma.
5. Yeni bir oturum aç, `prompts/YENI-SOHBET-BASLANGIC.md` şablonunu FAZ-00 için doldur ve faz dosyasındaki **Claude Code'a verilecek prompt** ile fazı uygulat.
6. Faz bitince ayrı bir oturumda `prompts/CLAUDE-FAZ-DENETIMI.md` ile denetlet. Kabul kriterleri ve 4 ilke kanıtlanmadan sonraki faza geçme.
7. Her fazda aynı döngüyü uygula.

> **Önemli:** Yeni başladığın için Claude'a bir seferde tüm projeyi yaptırma. Yalnızca tek fazı uygulat. Çalıştırdığı komutları, test sonuçlarını ve değiştirdiği dosyaları raporlamasını iste.

## 4. Faz çalışma döngüsü

```text
Yeni faz için yeni Claude Code oturumu (uygulama)
        ↓
Claude: Fazı ve bağımlılıkları özetler, çelişki varsa durur
        ↓
Claude: Sadece o fazı uygular, testleri çalıştırır, commit atar
        ↓
Claude: Değişiklik özeti + test çıktıları + 4 ilke raporu
        ↓
Ayrı Claude Code oturumu (denetim): kod / güvenlik / kabul kriterleri / 4 ilke
        ↓
BLOKE → aynı fazın uygulama oturumunda düzeltme
GEÇİŞE HAZIR → GitHub'a push, sonraki faz
```

**Faz tamamlandı demek için** yalnızca Claude'un “bitti” demesi yeterli değildir. İlgili kabul kriterleri, test çıktıları ve mümkünse uygulamanın ekran görüntüsü/manuel kontrolü bulunmalıdır.

## 5. Proje özeti

Projenin fikir kısmı ile hedef müşterinin varsayımsal ihtiyacı ayrı belgelenmiştir: `docs/MUSTERI_IHTIYACLARI_VE_VARSAYIMLAR.md`. Gerçek müşteri görüşmesi yapılmadığı için müşteri talebi doğrulanmış gibi gösterilmemiştir.

Motolens; kullanıcıların motosiklet veya scooter bilgilerini ve ilan fotoğraflarını ekleyerek fotoğraflarda görülebilen olası hasar/eksiklikler hakkında açıklamalı bir ön değerlendirme almasını amaçlar. Analiz raporları karar desteği sağlar; ekspertiz, mekanik muayene veya kesin değer tespiti değildir.

İlk sürüm (MVP):
- Hesap oluşturma, giriş, şifre sıfırlama ve profil
- Motosiklet/scooter kaydı
- Bir kayıt için sınırlı sayıda fotoğraf yükleme
- Sunucu tarafında çalışan görsel AI analiz servisi
- Bulgular, belirsizlikler ve önerilen kontrol adımlarını içeren rapor
- Kullanıcının kendi analiz geçmişini görüntülemesi ve silmesi
- Hesabın, kayıtlar ve fotoğraflarla birlikte silinmesi

İki aracı karşılaştırma yapıldı (FAZ-12). İleri sürüm: topluluk odaları/oylama, doğrulanabilir veri kaynağı bulunduğunda piyasa eğilimleri, bildirimler ve abonelik/kredi sistemi.

## 6. Teknoloji özeti

- Next.js App Router + React
- TypeScript (strict)
- Tailwind CSS + shadcn/ui
- Supabase (PostgreSQL, Auth, Storage, RLS)
- Zod ile sunucu tarafı doğrulama
- Görsel anlayabilen bir AI API'si; sağlayıcı bir adaptör arkasında
- Vitest ve Playwright ile birim/entegrasyon/uçtan uca testleri
- Vercel dağıtımı; PWA özellikleri son fazda
- Sürümler: Node.js 26 LTS, Next.js 16.5, React 19, TypeScript 6.0, Tailwind CSS 4.3, Zod 4, Vitest 4, Playwright 1.65

Ayrıntılar: `TEKNOLOJI_KARARLARI.md`. Ölçülebilir performans ve UI/UX hedefleri: `docs/PERFORMANS_VE_UX_HEDEFLERI.md`.

## 6.1 Kurulum ve çalıştırma

Gerekenler: [Node.js 26 LTS](https://nodejs.org) ve Git. Ana sayfa anahtarsız açılır; giriş ve kayıt için Supabase değerleri `.env.local` dosyasında olmalıdır (`docs/KIMLIK_DOGRULAMA.md`).

```bash
git clone https://github.com/atesardavas/motolens.git
```

```bash
cd motolens
```

```bash
npm ci
```

```bash
npm run dev
```

Tarayıcıda http://localhost:3000 açılır. Durdurmak için terminalde `Ctrl + C`.

| Komut | Ne yapar? |
|---|---|
| `npm run lint` | Kod ve erişilebilirlik kurallarını denetler |
| `npm run format` | Kodu tek biçime getirir (`format:check` yalnızca kontrol eder) |
| `npm run typecheck` | TypeScript tip kontrolü |
| `npm test` | Birim testleri (Vitest) |
| `npm run test:e2e` | Derler ve gerçek tarayıcıda dener (Playwright; önce `npm run db:start`) |
| `npm run test:canli` | Yayındaki siteyi dener (`docs/YAYINLAMA.md`) |
| `npm run test:visual` | Ana ekranların 360 / 768 / 1280 px görüntüsünü `tests/visual/ekranlar/` içine kaydeder |
| `npm run db:start` / `npm run test:db` | Yerel Supabase'i açar / erişim testlerini çalıştırır (Docker ister; `docs/VERITABANI.md`) |
| `npm run build` / `npm run start` | Yayın sürümünü derler / açar |

Playwright'ı bilgisayarında ilk kez çalıştırmadan önce tarayıcısını bir kez kur:

```bash
npx playwright install chromium
```

Aynı kontroller her push ve Pull Request'te GitHub Actions'ta kendiliğinden çalışır.

## 6.2 Eklenen paketler ve gerekçeleri

| Paket | Neden? | Tarayıcıya iner mi? |
|---|---|---|
| `next`, `react`, `react-dom` | Uygulamanın çatısı | Evet (yaklaşık 148 KB, gzip) |
| `class-variance-authority`, `cn` | shadcn/ui'da varyant ve sınıf birleştirme; `cn` shadcn'in resmi paketi | `class-variance-authority` evet; `cn` yalnızca sunucuda (tarayıcıya inseydi yaklaşık 11 KB) |
| `lucide-react` | Kararlaştırılan tek ikon seti | Yalnızca istemci bileşenindeki ikonlar; diğerleri hazır SVG olarak gelir |
| `@supabase/supabase-js`, `@supabase/ssr` | Veritabanı, Storage ve çerezli oturum | Hayır; yalnızca sunucuda |
| `zod` | Form ve bağlantı doğrulaması | Hayır; yalnızca sunucuda |
| `supabase` | Yerel Supabase, migration ve tip üretimi | Hayır |
| `server-only` | Sunucu kodunun tarayıcıya sızmasını derlemede engeller | Hayır |
| `tailwindcss`, `@tailwindcss/turbopack`, `tw-animate-css`, `shadcn` | Stil üretimi; `shadcn` ortak CSS'i ve bileşen ekleme aracını sağlar | Yalnızca üretilen CSS |
| `typescript`, `@types/*` | Tip kontrolü | Hayır |
| `eslint`, `eslint-config-next`, `eslint-plugin-jsx-a11y`, `prettier` | Kod kalitesi, erişilebilirlik, biçim | Hayır |
| `vitest`, `@playwright/test` | Birim ve tarayıcı testleri | Hayır |

## 7. 4 Temel İlke

Projede dört ilke bütün fazlarda önceliklidir: **(i) Güvenlik, (ii) Performans ve Hız, (iii) Kullanıcı Deneyimi (UX), (iv) Front-End Tasarım Kalitesi.** Her ilkenin `.claude/rules/` içinde ayrı bir kural dosyası vardır. Her faz dosyasında o faza özel “4 Temel İlke Kontrolü” bölümü bulunur. Ölçülebilir hedefler, çatışma kuralı (Güvenlik → Performans → UX → Tasarım) ve faz × ilke matrisi `docs/DORT_TEMEL_ILKE.md` dosyasındadır.

## 7.1 Performans ve UI/UX hedefleri

Performans yalnızca “hızlı olsun” şeklinde bırakılmamıştır. Core Web Vitals hedefleri, ilk yayın için laboratuvar hedefleri ve erişilebilirlik kontrolleri `docs/PERFORMANS_VE_UX_HEDEFLERI.md` dosyasında tanımlıdır.

## 8. Güvenlikte vazgeçilmez kurallar

- AI sağlayıcı anahtarı ve Supabase secret anahtarı tarayıcıya konulmaz.
- Kullanıcı sahipliği yalnızca arayüzde değil, her sunucu işleminde doğrulanır. Okumada buna Supabase RLS politikaları da eklenir. `analyses`, `analysis_images` ve Storage yazımında RLS atlanır; koruma servisteki sahiplik kontrolü, tablolar için bileşik foreign key ve zorunlu negatif testtir (`docs/KARAR_KAYITLARI.md` K-01). `motorcycles` (ekleme, güncelleme, silme) ve `profiles` (güncelleme) yazımı ise kullanıcı oturumuyla ve RLS altında yapılır.
- Fotoğraflar özel bucket'ta tutulur; herkese açık kalıcı URL kullanılmaz.
- Dosya türü, boyutu, sayısı ve gerçek dosya içeriği kontrol edilir.
- AI yanıtı doğrulanmamış dış girdidir; Zod şemasıyla kontrol edilmeden raporda kullanılmaz.
- Fotoğraftan motorun iç sağlığı, fren/ABS işlevi, şasi doğruluğu veya kilometre gerçekliği kesin biçimde iddia edilmez.
- Kişisel veri ve ilan fotoğrafları loglara gereksiz yere yazılmaz.
- Yayın öncesinde KVKK, gizlilik metni, açık rıza/aydınlatma ve veri saklama süreçleri yetkin kişi tarafından gözden geçirilir.

## 9. AutoLens referansı ve özgünlük

AutoLens'in resmi sitesi; ilan fotoğraflarından AI analizi, araç karşılaştırması, topluluk odaları/oylama ve piyasa trendlerini tanıtıyor. Motolens bu ürün kategorisinden esinlenir; AutoLens'in marka kimliğini, görsel tasarımını, metinlerini veya özel varlıklarını kopyalamaz. Motolens'in kullanıcı akışları ve tasarım sistemi özgün hazırlanmalıdır. İncelenen sayfalar `docs/KAYNAKLAR-VE-REFERANSLAR.md` dosyasında listelenmiştir.

---

**Teslim notu:** Uygulama canlıdadır; giriş, motosiklet kaydı, fotoğraf yükleme, yapay zekâ analizi, rapor, geçmiş, analiz silme ve çıkış canlıda denendi. Yeni kayıt, motosiklet silme, hesap silme ve karşılaştırma yerel testlerde doğrulandı. Yol haritası `roadmap/`, yapay zekâ kuralları `CLAUDE.md` ve `.claude/rules/` içindedir. Teslimde olmayan işler: `docs/ODEV_PLANI.md`.
