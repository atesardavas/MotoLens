# FAZ-01 — Proje kurulumu ve temel altyapı

**Durum:** Tamamlandı (21.12.2026)  
**Ön koşul:** FAZ-00  
**Kapsam:** Yalnızca bu faz. Sonraki faza ait geliştirmeyi başlatma.

## Amaç
Bu fazın amacı: proje kurulumu ve temel altyapı adımını kontrollü ve test edilebilir şekilde tamamlamak.

## Yapılacaklar
- [x] `TEKNOLOJI_KARARLARI.md` → Sürüm kararları tablosundaki sürümleri kur; Node.js LTS sürümünün Next.js ve Vercel tarafından desteklendiğini doğrula. → Kanıt: `package.json`, `package-lock.json`, `TEKNOLOJI_KARARLARI.md` → FAZ-01 sürüm notu
- [x] Next.js App Router + TypeScript strict projesini `src/` dizinini kullanarak oluştur (`src/app`, `src/components`, `src/lib`). → Kanıt: `src/`, `tsconfig.json` (`strict: true`)
- [x] Tailwind CSS ve shadcn/ui kurulumunu tamamla. → Kanıt: `src/app/globals.css`, `components.json`, `docs/UI_UX_NOTES.md`
- [x] ESLint, formatlama ve `typecheck`, `lint`, `build` scriptlerini hazırla. → Kanıt: `eslint.config.mjs`, `.prettierrc.json`, `package.json`
- [x] `.env.example` oluştur; gerçek sırları ekleme. → Kanıt: `.env.example` (değerler boş)
- [x] Temel layout, hata sayfası ve not-found sayfasını ekle. → Kanıt: `src/app/layout.tsx`, `error.tsx`, `not-found.tsx`
- [x] Vitest ve Playwright'ı kur; her biri için çalışan en az bir gerçek test ve `package.json` script'i ekle (K-07). → Kanıt: `tests/unit/` (6 test), `tests/e2e/` (3 test × 2 ekran boyutu)
- [x] CI kur: GitHub Actions her push ve Pull Request'te `lint`, `typecheck`, test ve `build` çalıştırsın (K-07). → Kanıt: `.github/workflows/ci.yml`; ilk çalışma: https://github.com/atesardavas/MotoLens/actions/runs/50913856710
- [x] Fazın sonunda Vercel'e deneme yayını yap (K-07). Vercel hesabını ve GitHub bağlantısını kullanıcı açar. → Kanıt: https://motolens-gilt.vercel.app, kaynak commit `1002b4e`. GitHub otomatik yayın bağlantısı henüz yok (Açık riskler)

## Üretilecek çıktılar
- Çalışan başlangıç Next.js projesi
- `package.json` scriptleri ve yapılandırmalar
- `.env.example` ve `.gitignore`
- Kurulum/çalıştırma adımları `README` içine
- Test yapılandırmaları ve CI iş akışı (`.github/workflows/`)
- Deneme yayını adresi

## Kabul kriterleri
- [x] Temiz kurulumdan sonra geliştirme sunucusu açılır. → Kanıt: ayrı temiz kopyada `npm ci` + `npm run dev` → `/` 200, konsol hatası yok
- [x] `npm run lint`, `npm run typecheck` ve `npm run build` başarılıdır. → Kanıt: yerelde ve CI'da geçti
- [x] Git deposuna `.env.local`, anahtar veya kişisel veri eklenmez. → Kanıt: `git ls-files` taraması; `.env*` olarak yalnızca `.env.example` var
- [x] Vitest ve Playwright testleri yerelde ve CI'da başarılıdır. → Kanıt: yerelde 6 + 6 geçti; CI yeşil
- [x] Deneme yayını `https://` ile açılır. → Kanıt: 21.12.2026, `/` 200 ve `/yok` 404 (Vercel aracıyla okundu)
- [x] Boş başlangıç sayfası mobil ve masaüstünde açılır. → Kanıt: Playwright `mobil-360` ve `masaustu-1280`
- [x] Uygulama kaynakları `src/` altında tutulur; `.claude/rules/` içindeki `paths` eşleşmeleri doğrulanır. → Kanıt: `paths` desenleri dosyalarla karşılaştırıldı; 03, 05 ve 07 eşleşiyor. 04'ün hedef klasörlerinde henüz `.ts` dosyası yok, FAZ-03'te eşleşecek (A-06 açık)

## 4 Temel İlke Kontrolü (bu faza özel)
Genel kurallar: `docs/DORT_TEMEL_ILKE.md` ve `.claude/rules/`. Çatışmada öncelik: Güvenlik → Performans → UX → Tasarım.

### (i) Güvenlik
- [x] `.env.local` git'e girmesin; `.env.example` yalnızca değişken adları içersin. → Kanıt: `.gitignore`, `.env.example`
- [x] `next.config` içinde güvenlik başlıklarını (CSP, HSTS, nosniff, Referrer-Policy, Permissions-Policy, frame-ancestors) kur. → Kanıt: `src/lib/security-headers.ts`, birim ve E2E testleri. CSP'de `'unsafe-inline'` var → A-28
- [x] `server-only` paketini ekle; sır kullanacak modüller için klasör yapısını (`src/lib/server/`) hazırla. → Kanıt: `src/lib/server/README.md`; geçici kopyada istemciden çağrılınca `npm run build` hata verdi
- [x] Deneme yayınında ve CI'da gizli anahtar veya gerçek kullanıcı verisi bulunmasın. → Kanıt: Vercel projesinde ortam değişkeni yok; `ci.yml` secret kullanmıyor
- [x] `npm audit` çalıştır ve sonucu raporla; lock dosyasını commit et. → Kanıt: 21.12.2026: `found 0 vulnerabilities`

### (ii) Performans ve Hız
- [x] Sürümleri `TEKNOLOJI_KARARLARI.md` → Sürüm kararları tablosuna göre kur; `engines` ve `.nvmrc` ekle. → Kanıt: `package.json`, `.nvmrc`
- [x] Başlangıç sayfasının ilk yükleme JS değerini `docs/PERFORMANS_VE_UX_HEDEFLERI.md` yöntemiyle ölç ve kaydet (referans ölçüm). → Kanıt: 158,2 KB → `docs/PERFORMANS_VE_UX_HEDEFLERI.md` → Ölçüm kayıtları
- [x] Gereksiz paket ekleme; eklenen her paketin gerekçesini README'ye yaz. → Kanıt: `README.md` Bölüm 6.2

### (iii) Kullanıcı Deneyimi (UX)
- [x] Hata (`error.tsx`) ve bulunamadı (`not-found.tsx`) sayfaları sade Türkçe mesaj ve ana sayfaya dönüş bağlantısı içersin. → Kanıt: birim ve E2E testleri; bilerek hata atan geçici sayfada "Tekrar dene" denendi
- [x] ESLint'i 9.x sürümünde tut; `eslint-plugin-jsx-a11y` kurallarını etkinleştir. → Kanıt: ESLint 9.39.5, `eslint.config.mjs`

### (iv) Front-End Tasarım Kalitesi
- [x] `<html lang="tr">` ayarla; `next/font` ile Türkçe karakter destekli fontu (`latin-ext`) yükle. → Kanıt: `src/app/layout.tsx`, E2E testi
- [x] Tailwind v4 `@theme` iskeletini oluştur (token değerleri FAZ-02'de doldurulacak). → Kanıt: `src/app/globals.css`

**Gizlilik:** Gerçek kullanıcı verisi, parola, API anahtarı veya gizli token'ı kodda, logda veya örnek dosyada tutma.

## Kapsam dışı / faza özel uyarı
Önce mevcut klasörü incele. Klasör doluysa dosyaları ezme. Yalnızca başlangıç altyapısını kur; Supabase iş mantığını ve AI entegrasyonunu bu fazda yapma.

## Claude Code'a verilecek prompt

```text
Yalnızca FAZ-01-proje-kurulumu-ve-temel-altyapi dosyasında tanımlanan FAZ-01 kapsamını uygula.

Önce aktif faz dosyasını ve `ROADMAP.md` içindeki bağımlılıklarını oku. `PROJE_BILGISI.md` ve `TEKNOLOJI_KARARLARI.md` dosyalarına yalnızca bu faz için gereken kararları doğrulamak üzere başvur. `.claude/rules/` kuralları otomatik uygulanır; tüm roadmap dosyalarını veya önceki sohbetleri tekrar bağlama yükleme.

Mevcut dosyaları, git durumunu ve kullanıcı değişikliklerini incele. Ön koşul eksikse durup nedeni açıkla. Sadece aktif fazın görevlerini yap; kapsamı genişletme ve sonraki fazın koduna geçme. Belirsiz kararı varsayım olarak işaretle.

Uygun testleri çalıştır; çalıştırılmayan testi başarılı gösterme. Mevcutsa `lint`, `typecheck`, test ve `build` komutlarını kullan; eksik script uydurma.

Faz dosyasındaki “4 Temel İlke Kontrolü” maddelerini (Güvenlik, Performans, UX, Front-End Tasarım) görevin parçası say.

Sonuçta değişen dosyaları, çalıştırılan komutların gerçek çıktılarını, kabul kriterlerine ait kanıtları, her ilke için “karşılandı / kısmen / uygulanmadı + kanıt” içeren 4 ilke raporunu ve açık riskleri raporla. Kanıtlanmayan checkbox'ı işaretleme ve fazı kendiliğinden kapatma.
```

## Faz sonu notu

- Tamamlanma tarihi: 21.12.2026 (uygulama ve denetim aynı gün, ayrı oturumlarda)
- Pull Request: https://github.com/atesardavas/MotoLens/pull/3 (merge commit `fc7727d`)
- Dal: `claude/charming-maxwell-4bbw8i` (oturum ortamının zorunlu dalı; `faz-01` yerine)
- Test sonucu: `lint`, `format:check`, `typecheck`, `build` geçti; Vitest 6/6, Playwright 6/6; `npm audit` 0 bulgu.
- Deneme yayını: https://motolens-gilt.vercel.app (21.12.2026, commit `1002b4e`, Node.js 26.15.1, Next.js 16.5.3).
  - Yöntem: Vercel GitHub uygulaması kurulu olmadığı için yayın Git bağlantısıyla değil, Vercel API'siyle başlatıldı; derleme bu herkese açık depodan sabit commit'i indirdi.
  - Vercel ilk yayını kendiliğinden "production" hedefine koydu. Bu yine deneme yayınıdır; üretim yayını FAZ-11'dedir (K-07).
  - Güvenlik başlıkları `/` ve `/yok` yanıtlarında görüldü.
  - Kullanıcı 21.12.2026'da adresin kendi tarayıcısında açıldığını bildirdi.
- Claude denetimi: `GEÇİŞE HAZIR` — ayrı oturumda `6e03966` commit'i denetlendi. Denetimde `lint`, `format:check`, `typecheck` ve `build` geçti; Vitest 6/6, Playwright 6/6, `npm audit` 0 bulgu. Lighthouse mobil, yerel, 3 ölçüm: Performance 98, LCP 0,8 sn, CLS 0, JS 158,2 KB. Kaynak: PR 3 açıklaması
- 4 ilke raporu (Güvenlik / Performans / UX / Tasarım):
  - Güvenlik: kısmen — başlıklar, `server-only`, sır taraması ve negatif testler tamam; deneme yayınında başlıklar doğrulandı; CSP `'unsafe-inline'` içeriyor (A-28).
  - Performans: karşılandı — LCP 0,8 sn, CLS 0, JS 158,2 KB (sınır 170 KB). Pay az (A-29).
  - UX: karşılandı — Türkçe hata ve 404 sayfaları, klavye testi, 360 px'te taşma yok, 44 px buton.
  - Tasarım: karşılandı — token iskeleti, `lang="tr"`, `latin-ext` font. Değerler geçici; FAZ-02'de kesinleşir.
- İlke çatışması ve seçilen çözüm: Güvenlik–Performans. Sıkı CSP (nonce) her sayfanın her istekte üretilmesini gerektirir. FAZ-01'de kullanıcı verisi ve girdisi olmadığı için başlıklar faz dosyasının istediği gibi `next.config` içinde kuruldu; nonce A-28 ile FAZ-04 öncesine bırakıldı.
- Açık riskler:
  - Vercel–GitHub bağlantısı yok: yeni commit'ler kendiliğinden yayınlanmaz. Kullanıcı Vercel GitHub uygulamasını kurunca bağlanır. **Güncelleme (22.12.2026): bağlantı kuruldu, commit'ler kendiliğinden yayınlanıyor.**
  - CSP `'unsafe-inline'` (A-28). SRI ayarı da denendi, satır içi script'leri kurtarmadı.
  - JS bütçesinde yaklaşık 12 KB pay kaldı (A-29).
  - ESLint 9'un resmi desteği bitti (A-21).
  - Kök düzenin (`layout.tsx`) kendisi hata verirse Next.js'in İngilizce varsayılan sayfası görünür; `global-error.tsx` FAZ-02'de değerlendirilmeli.
