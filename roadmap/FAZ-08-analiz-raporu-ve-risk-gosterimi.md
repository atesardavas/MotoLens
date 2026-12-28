# FAZ-08 — Analiz raporu ve risk gösterimi

**Durum:** İkinci denetim bekliyor  
**Ön koşul:** FAZ-07  
**Kapsam:** Yalnızca bu faz. Sonraki faza ait geliştirmeyi başlatma.

## Amaç
Bu fazın amacı: analiz raporu ve risk gösterimi adımını kontrollü ve test edilebilir şekilde tamamlamak.

## Yapılacaklar
- [x] AI raporu için okunabilir rapor sayfası oluştur.
- [x] Genel risk, kanıt kalitesi, bulgular, fotoğraf referansları ve önerileri göster.
- [x] Her bulguda önem ve güven seviyesini farklı kavramlar olarak sun.
- [x] “Değerlendirilemeyen konular” bölümünü görünür göster.
- [x] Raporun ekspertiz olmadığı uyarısını sonuçtan ayrı ve okunabilir sun.
- [x] AI metnini güvenli biçimde render et; HTML çalıştırma.
- [x] Küçük ekranda kart/accordion düzeni kullan.

> **FAZ-07 denetiminden not:** Kaydedilen `not_assessable` listesi 17 maddeye çıkabilir (AI'dan en fazla 12 + sunucunun eklediği 5 sabit konu). Rapor veritabanından okunurken 12 sınırı uygulanmamalıdır; yoksa geçerli rapor reddedilir.

## Üretilecek çıktılar
- Rapor bileşenleri ve sayfası
- Risk/kanıt gösterim sözlüğü
- Rapor görüntüleme testleri

## Kabul kriterleri
- [x] Her raporda sınırlamalar ve değerlendirme dışı konular gösterilir.
- [x] Risk rengi tek başına anlam taşımaz; metin etiketi de vardır.
- [x] Bulgu fotoğraf referansı doğru görsele yönlendirir.
- [x] Yetersiz kanıt durumu yüksek güvenli sonuç gibi sunulmaz.

## 4 Temel İlke Kontrolü (bu faza özel)
Genel kurallar: `docs/DORT_TEMEL_ILKE.md` ve `.claude/rules/`. Çatışmada öncelik: Güvenlik → Performans → UX → Tasarım.

### (i) Güvenlik
- [x] AI metni yalnızca doğrulanmış alanlardan, düz metin olarak render edilsin; `dangerouslySetInnerHTML` yok.
- [x] Rapor görselleri signed URL ile; rapor sayfası public cache'e düşmesin.

### (ii) Performans ve Hız
- [x] Rapor görselleri küçük önizleme + istek üzerine büyütme (`next/dynamic` ile görsel büyütücü).
- [x] Rapor sayfası LCP ≤ 2,5 sn (mobil, laboratuvar) ölçülsün.

### (iii) Kullanıcı Deneyimi (UX)
- [x] **Ana odak.** Genel risk, kanıt kalitesi, bulgular, öneriler ve “Fotoğraftan değerlendirilemez” bölümü net sırayla.
- [x] Önem ve güven ayrı kavramlar; “yetersiz kanıt” yüksek güvenli sonuç gibi görünmesin.
- [x] Bulgudan ilgili fotoğrafa geçiş klavyeyle de çalışsın; “ekspertiz değildir” uyarısı görünür.

### (iv) Front-End Tasarım Kalitesi
- [x] **Ana odak.** Risk rozetleri `risk-*` tokenlarıyla, ikon + metin etiketiyle.
- [x] Mobilde kart/accordion, masaüstünde iki sütunlu (bulgular + fotoğraflar) düzen.
- [x] Bilgi hiyerarşisi: özet en üstte, ayrıntı aşağıda; tek birincil eylem (“Kontrol listesine git”; “Kontrol listesini kaydet” açık karardır, A-07).
- [x] Ekran görüntüleri (360/768/1280) güncellensin.

**Gizlilik:** Gerçek kullanıcı verisi, parola, API anahtarı veya gizli token'ı kodda, logda veya örnek dosyada tutma.

## Kapsam dışı / faza özel uyarı
Raporu AI cevabından doğrudan HTML oluşturup gösterme. Önceden doğrulanmış alanları kontrollü UI bileşenleriyle render et.

## Claude Code'a verilecek prompt

```text
Yalnızca FAZ-08-analiz-raporu-ve-risk-gosterimi dosyasında tanımlanan FAZ-08 kapsamını uygula.

Önce aktif faz dosyasını ve `ROADMAP.md` içindeki bağımlılıklarını oku. `PROJE_BILGISI.md` ve `TEKNOLOJI_KARARLARI.md` dosyalarına yalnızca bu faz için gereken kararları doğrulamak üzere başvur. `.claude/rules/` kuralları otomatik uygulanır; tüm roadmap dosyalarını veya önceki sohbetleri tekrar bağlama yükleme.

Mevcut dosyaları, git durumunu ve kullanıcı değişikliklerini incele. Ön koşul eksikse durup nedeni açıkla. Sadece aktif fazın görevlerini yap; kapsamı genişletme ve sonraki fazın koduna geçme. Belirsiz kararı varsayım olarak işaretle.

Uygun testleri çalıştır; çalıştırılmayan testi başarılı gösterme. Mevcutsa `lint`, `typecheck`, test ve `build` komutlarını kullan; eksik script uydurma.

Faz dosyasındaki “4 Temel İlke Kontrolü” maddelerini (Güvenlik, Performans, UX, Front-End Tasarım) görevin parçası say.

Sonuçta değişen dosyaları, çalıştırılan komutların gerçek çıktılarını, kabul kriterlerine ait kanıtları, her ilke için “karşılandı / kısmen / uygulanmadı + kanıt” içeren 4 ilke raporunu ve açık riskleri raporla. Kanıtlanmayan checkbox'ı işaretleme ve fazı kendiliğinden kapatma.
```

## Faz sonu notu

- Tamamlanma tarihi: Uygulama 27.12.2026; faz denetimden sonra kapanır
- Dal: `faz-08`
- Test sonucu (yerel Supabase): `lint`, `format:check`, `typecheck`, `build` geçti; denetim düzeltmesinden sonra Vitest 246/246, veritabanı testleri 130/130, Playwright 160 geçti, 3 atlandı (geniş ekran testinin mobil kopyası); `npm audit` 0 bulgu; tarayıcı dosyalarında sır taraması 0 dosya. Gerçek AI çağrısı yapılmadı; rapor ekranı kayıtlı örnek sonuç ve sahte sağlayıcıyla denendi.
- Claude denetimi: Ayrı oturum, `377cadc`: `BLOKE` (1 P1, 4 P2). Düzeltmeler yapıldı; ikinci denetim bekliyor.
- Denetim düzeltmeleri (28.12.2026):
  - P1: geniş ekranda fotoğraf sütunu sabitlenmiyor; bulgudan gidilen fotoğraf tam görünüyor (K-45). Test düzeltmeden önce üç boyutta da (1024×700, 1280×800, 1366×650) görünürlük 0 ile başarısız oldu, sonra geçti.
  - P2: "Yetersiz kanıt" yanında "İyi: net ve yeterli" yazmıyor (K-44); test verisi 6 fotoğrafı destekliyor; istek sınırı riski ve `GET` adresi belgelere yazıldı.
- Kanıtlar:
  - Sınırlamalar her raporda: `tests/unit/report.test.tsx` (4 sonuç türü), `tests/db/report.test.ts` (17 madde)
  - Risk ve önem metni + ikon: `risk-badge.tsx`, `tests/unit/report.test.tsx`
  - Bulgu doğru fotoğrafa gider (aradan fotoğraf silinmişken, AI'a giden dosyayla karşılaştırılarak): `tests/db/report.test.ts`; klavyeyle gidiş ve dönüş: `tests/e2e/rapor.spec.ts`
  - Yetersiz kanıt ve motosiklet görünmeyen sonuç: `tests/unit/report.test.tsx`, `tests/e2e/rapor.spec.ts`
  - Olumsuz testler (oturumsuz, başkasının raporu ve fotoğrafı, bozuk kayıt, HTML içeren metin, açılamayan fotoğraf, bağlantı kesikken büyütme): `tests/db/report.test.ts`, `tests/e2e/rapor.spec.ts`
- 4 ilke raporu (Güvenlik / Performans / UX / Tasarım):
  - Güvenlik: karşılandı — kayıt okunurken yeniden doğrulanır, metin düz metindir, bağlantılar en fazla 10 dakika geçerlidir, sayfa ve fotoğraf yanıtı `no-store`.
  - Performans: karşılandı (yerel) — LCP 0,81–0,83 sn, CLS 0, Lighthouse 99, JS 167,6 KB. Yayında ölçülmedi; denetim düzeltmesinden sonra yeniden ölçülmedi (yalnızca sunucuda çalışan kod ve sınıf adı değişti).
  - UX: karşılandı — uyarı, sonuç, bulgular, sınırlar ve kontrol listesi sırayla; ekran okuyucu denenmedi.
  - Tasarım: karşılandı — yeni renk tokenı yok; mobilde kart, 1024 px'ten itibaren iki sütun; görüntüler `tests/visual/ekranlar/rapor*`.
- İlke çatışması ve seçilen çözüm: "Ekspertiz değildir" uyarısı özetin üstündedir (dürüstlük, "özet en üstte" düzeninden önce gelir). Yükleniyor iskeleti yoktur; bulunamayan rapor gerçek 404 dönsün diye (Güvenlik > UX).
- Açık riskler:
  - JS payı 2,4 KB kaldı. FAZ-09 bu sayfaya silme düğmesi ekleyecek; gerekirse yükleme bileşeni `next/dynamic` ile ayrılmalı.
  - Sayfa 10 dakikadan uzun açık kalırsa henüz inmemiş önizleme açılmaz; ekranda "Sayfayı yenile" yazar. Büyütme her seferinde yeni bağlantı alır.
  - Panel, geçmiş ve onlardan açılan `/analizler/ornek-*` sayfaları hâlâ örnek veridir (FAZ-09).
  - Yayında denenmedi.
