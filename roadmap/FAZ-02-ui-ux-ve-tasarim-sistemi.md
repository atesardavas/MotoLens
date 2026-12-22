# FAZ-02 — UI/UX ve tasarım sistemi

**Durum:** Tamamlandı (22.12.2026)  
**Ön koşul:** FAZ-01  
**Kapsam:** Yalnızca bu faz. Sonraki faza ait geliştirmeyi başlatma.

## Amaç
Bu fazın amacı: ui/ux ve tasarım sistemi adımını kontrollü ve test edilebilir şekilde tamamlamak.

## Yapılacaklar
- [x] Motolens için özgün renk, tipografi, boşluk, radius ve gölge tokenları tanımla. → Kanıt: `src/app/globals.css`, `docs/UI_UX_NOTES.md` Bölüm 2
- [x] Mobil öncelikli ana layout, header, footer ve navigasyonu oluştur. → Kanıt: `src/components/layout/`; mobilde alt menü, 768 px'ten sonra üst menü
- [x] Ekran iskeletleri: giriş, kayıt, dashboard, yeni analiz, analiz durumu, rapor, geçmiş, profil. → Kanıt: `src/app/(herkese-acik)/`, `src/app/(uygulama)/`
- [x] Loading, empty, error, disabled ve success durumlarını tasarla. → Kanıt: `docs/UI_UX_NOTES.md` Bölüm 4; `tests/e2e/ekranlar.spec.ts`
- [x] Formlar için etiket, klavye, focus ve hata mesajı erişilebilirliğini uygula. → Kanıt: `field.tsx`, `form.tsx`; E2E form testleri
- [x] shadcn/ui bileşenlerini gerektiği kadar özelleştir; gereksiz UI kütüphanesi ekleme. → Kanıt: `src/components/ui/`; paket eklenmedi, `@base-ui/react` kaldırıldı

## Üretilecek çıktılar
- Tasarım tokenları ve temel UI bileşenleri
- Responsive sayfa iskeletleri
- Kısa `docs/UI_UX_NOTES.md`

## Kabul kriterleri
- [x] 360px genişlikte temel akış yatay kaydırmasızdır. → Kanıt: E2E, `mobil-360`: 10 adresin bütün durumları ve temel akış testi
- [x] Klavye ile ana navigasyon ve formlar kullanılabilir. → Kanıt: E2E: menü, giriş formu ve silme onayı klavye testleri
- [x] Ekranlar loading/empty/error durumlarına sahiptir. → Kanıt: E2E bütün durumları açar. Ana sayfa sabittir, bu durumlar gerekmez; durum ekranının "boş" hali (taslak) FAZ-06'dadır
- [x] AutoLens görsel kimliği veya metinleri kopyalanmamıştır. → Kanıt: Bütün öğeler sıfırdan yazıldı (`docs/UI_UX_NOTES.md` Bölüm 1). Kullanıcı 22.12.2026'da baktı ve "benzemiyor" dedi. AutoLens'i daha modern, Motolens'i daha basit buldu (FAZ-08 için tasarım notu)

## 4 Temel İlke Kontrolü (bu faza özel)
Genel kurallar: `docs/DORT_TEMEL_ILKE.md` ve `.claude/rules/`. Çatışmada öncelik: Güvenlik → Performans → UX → Tasarım.

### (i) Güvenlik
- [x] Mock veri açıkça `mock` olarak işaretlensin ve üretim akışına bağlanmasın. → Kanıt: `src/mocks/`, "Prototip: örnek veri (mock)" şeridi; E2E her ekranda arar
- [x] Formlarda ileride sunucu doğrulaması yapılacağını varsay; istemci doğrulamasını güvenlik kontrolü sanma. → Kanıt: `field.tsx` açıklaması; JavaScript açıkken yazılanlar gönderilmez. JavaScript kapalıyken form POST ile uygulamanın sunucusuna gider; şifre adrese yazılmaz (E2E)

### (ii) Performans ve Hız
- [x] Fontlar `next/font` ile, yalnızca gereken ağırlıklarla yüklensin; CLS ≤ 0,1. → Kanıt: Barlow 400/600, Barlow Condensed 600; CLS 0 (9 ölçüm)
- [x] Sayfa iskeletleri Server Component olsun; `use client` yalnızca etkileşimli küçük bileşenlerde. → Kanıt: Hiçbir `page.tsx` istemci bileşeni değil; `use client` 9 küçük dosyada
- [x] Görsel yer tutucularında sabit en-boy oranı kullan. → Kanıt: `report-screen.tsx`, `aspect-4/3`

### (iii) Kullanıcı Deneyimi (UX)
- [x] Her ekran iskeletinde 5 durum (yükleniyor, boş, hata, başarılı, devre dışı) tasarlansın. → Kanıt: `docs/UI_UX_NOTES.md` Bölüm 4 tablosu (yukarıdaki iki istisnayla)
- [x] 360 px'te yatay kaydırma yok; dokunma hedefleri ≥ 44 px; klavye ile navigasyon ve formlar çalışsın. → Kanıt: E2E: taşma ve 44 px yükseklik ölçümü
- [x] Hata mesajı formülü (ne oldu + neden + ne yapabilirsin) örnek metinlerle `docs/UI_UX_NOTES.md`'ye yazılsın. → Kanıt: `docs/UI_UX_NOTES.md` Bölüm 5

### (iv) Front-End Tasarım Kalitesi
- [x] **Bu fazın ana odağı.** Renk (primary, nötr, anlamsal, risk), tip ölçeği, 4 px boşluk ölçeği, radius, gölge ve süre tokenlarını `@theme` içinde tanımla. → Kanıt: `src/app/globals.css`; kontrast testi 34 çift × 2 tema
- [x] Buton, input, kart, rozet, uyarı ve iletişim kutusu bileşenlerini sınırlı varyantlarla `src/components/ui` içinde oluştur. → Kanıt: `src/components/ui/`
- [x] `docs/UI_UX_NOTES.md`: token tablosu, kontrast değerleri, bileşen varyantları, ekran başına birincil eylem. → Kanıt: Bölüm 2, 3 ve 4
- [x] Ana ekranların 360 / 768 / 1280 px Playwright ekran görüntülerini al (`tests/visual/`). → Kanıt: `tests/visual/ekranlar/` (33 açık, 8 karanlık tema görüntüsü)
- [x] Keyfi değer taraması (`grep`) temiz olsun; AutoLens'e benzeyen öğe olmasın. → Kanıt: 21.12.2026 `grep`: keyfi `[#…]` veya `[…px]` yok. Tek hex, CSS okuyamayan `icon.svg` içinde

**Gizlilik:** Gerçek kullanıcı verisi, parola, API anahtarı veya gizli token'ı kodda, logda veya örnek dosyada tutma.

## Kapsam dışı / faza özel uyarı
Bu fazda mock veri yalnızca UI prototipi için kullanılabilir ve açıkça mock olarak işaretlenmelidir. Gerçek kullanıcı/veritabanı işlemi ekleme.

## Claude Code'a verilecek prompt

```text
Yalnızca FAZ-02-ui-ux-ve-tasarim-sistemi dosyasında tanımlanan FAZ-02 kapsamını uygula.

Önce aktif faz dosyasını ve `ROADMAP.md` içindeki bağımlılıklarını oku. `PROJE_BILGISI.md` ve `TEKNOLOJI_KARARLARI.md` dosyalarına yalnızca bu faz için gereken kararları doğrulamak üzere başvur. `.claude/rules/` kuralları otomatik uygulanır; tüm roadmap dosyalarını veya önceki sohbetleri tekrar bağlama yükleme.

Mevcut dosyaları, git durumunu ve kullanıcı değişikliklerini incele. Ön koşul eksikse durup nedeni açıkla. Sadece aktif fazın görevlerini yap; kapsamı genişletme ve sonraki fazın koduna geçme. Belirsiz kararı varsayım olarak işaretle.

Uygun testleri çalıştır; çalıştırılmayan testi başarılı gösterme. Mevcutsa `lint`, `typecheck`, test ve `build` komutlarını kullan; eksik script uydurma.

Faz dosyasındaki “4 Temel İlke Kontrolü” maddelerini (Güvenlik, Performans, UX, Front-End Tasarım) görevin parçası say.

Sonuçta değişen dosyaları, çalıştırılan komutların gerçek çıktılarını, kabul kriterlerine ait kanıtları, her ilke için “karşılandı / kısmen / uygulanmadı + kanıt” içeren 4 ilke raporunu ve açık riskleri raporla. Kanıtlanmayan checkbox'ı işaretleme ve fazı kendiliğinden kapatma.
```

## Faz sonu notu

- Tamamlanma tarihi: 22.12.2026 (uygulama oturumu: 21.12.2026)
- PR: https://github.com/atesardavas/MotoLens/pull/4 (`main`'e birleşti, merge commit `d3d63d3`)
- Dal: `claude/zen-lamport-otjq7a` (oturum ortamının zorunlu dalı; `faz-02` yerine)
- Test sonucu: `lint`, `format:check`, `typecheck`, `build` geçti; Vitest 86/86, Playwright 42/42; `npm audit` 0 bulgu; axe-core 16 ekran ve durumda, iki temada 0 bulgu.
- Claude denetimi: `GEÇİŞE HAZIR` (ayrı oturum, `719b345`)
- 4 ilke raporu (Güvenlik / Performans / UX / Tasarım):
  - Güvenlik: karşılandı — mock veri işaretli ve ayrı klasörde; negatif testler (JavaScript'siz gönderim, geçersiz `durum` değeri, bilinmeyen kayıt 404). Oturum kontrolü FAZ-04'te.
  - Performans: karşılandı — LCP en çok 0,80 sn, CLS 0, JS en çok 156,2 KB, font 77,8 KB. INP ölçülmedi.
  - UX: karşılandı — 5 durum, Türkçe hata metinleri, klavye ve 360 px testleri. Ekran okuyucu ve gerçek telefon denemesi yapılmadı.
  - Tasarım: karşılandı — token dışı değer yok, 8 temel bileşen, iki tema, 41 ekran görüntüsü.
- İlke çatışması ve seçilen çözüm: Performans–bileşen kolaylığı. shadcn'in Base UI temelli parçaları yerine tarayıcının kendi öğeleri kullanıldı; davranış testlerle korunuyor.
- `global-error.tsx` kararı: Eklendi. Geçici kopyada kök düzen bilerek bozuldu; Türkçe sayfa açıldı (500), hata ayrıntısı görünmedi. Maliyeti yaklaşık 0,1 KB.
- Bulunan ve düzeltilen hata: Sayfa tam yüklenmeden menüye basılırsa focus yeni başlığa taşınmıyordu (100 denemede 6). Düzeltmeden sonra 100 denemede 0. 22.12.2026'da kalıcı E2E testi eklendi: `27452fb` öncesindeki `page-title.tsx` ile 20 denemenin 20'si kaldı, şimdiki kodla 20'si geçti.
- Açık riskler:
  - Karanlık tema yalnızca cihaz ayarını izler; uygulama içi düğme yok (K-08).
  - A-30 (form paketi) ve A-31 (şifre uzunluğu) FAZ-04 başında karara bağlanmalı.
  - `/panel` gibi kişisel ekranlar şimdilik oturumsuz açılır; yalnızca uydurma veri içerir. Gerçek veri bağlanmadan önce FAZ-04 kontrolü zorunludur.
  - "Genellikle birkaç dakika sürer" metni varsayımdır; FAZ-07'de ölçülmeli.
  - Ekran görüntüleri CI'da karşılaştırılmaz; görsel regresyon FAZ-10'dadır.
  - Vercel–GitHub bağlantısı kuruldu: `c0a5cd3`, `719b345` ve `main` (`d3d63d3`) kendiliğinden yayınlandı (22.12.2026'da GitHub ve Vercel kayıtlarından doğrulandı).
