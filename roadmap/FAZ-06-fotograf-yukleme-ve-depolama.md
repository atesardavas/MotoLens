# FAZ-06 — Fotoğraf yükleme ve depolama

**Durum:** Denetimde  
**Ön koşul:** FAZ-03, FAZ-05  
**Kapsam:** Yalnızca bu faz. Sonraki faza ait geliştirmeyi başlatma.

## Amaç
Bu fazın amacı: fotoğraf yükleme ve depolama adımını kontrollü ve test edilebilir şekilde tamamlamak.

## Yapılacaklar
- [x] Yeni analiz için en fazla 6 görsel seçimini uygula; sınırlar merkezi konfigürasyonda olsun.
- [x] JPEG, PNG, WebP kabul et; tarayıcıda seçilen kaynak dosya ≤ 8 MB, sunucuya gelen küçültülmüş dosya ≤ 4 MB (K-02).
- [x] Fotoğrafları route handler'a tek tek gönder; Server Action kullanma.
- [x] Uzantıya güvenme; MIME ve dosya imzasını sunucuda kontrol et.
- [x] Dosya adını sunucu tarafında UUID ile üret; kullanıcı dosya adını path olarak kullanma.
- [x] Private bucket'a kullanıcı/analiz path yapısıyla yükle.
- [x] Yükleme ve fotoğraf silmeyi yalnızca `draft` durumundaki analizde kabul et.
- [x] Yükleme sırasında ilerleme, iptal, hata ve yeniden deneme durumlarını göster.
- [x] Silme işlemi DB kaydı ve Storage nesnesini tutarlı temizlesin.

## Üretilecek çıktılar
- Güvenli upload servis/route
- Fotoğraf önizleme ve yükleme UI
- Dosya doğrulama ve sahiplik testleri

## Kabul kriterleri
- [x] Desteklenmeyen tür, aşırı boyut ve fazla dosya reddedilir.
- [x] Kullanıcı başka kullanıcının dosyasını alamaz/silemez.
- [x] Storage nesneleri public değildir; signed URL kısa ömürlüdür.
- [x] Yükleme hatası UI'ı kilitlemez ve kullanıcıya açıklanır.

## 4 Temel İlke Kontrolü (bu faza özel)
Genel kurallar: `docs/DORT_TEMEL_ILKE.md` ve `.claude/rules/`. Çatışmada öncelik: Güvenlik → Performans → UX → Tasarım.

### (i) Güvenlik
- [x] **Ana odak.** Sunucuda adet (≤ 6), boyut (≤ 4 MB), MIME ve dosya imzası kontrolü.
- [x] Görsel yeniden kodlansın ve **EXIF/GPS metadata silinsin**; dosya adı UUID.
- [x] Private bucket, ≤ 10 dk signed URL; başka kullanıcının dosyasını alma/silme negatif testi.
- [x] Kısmi başarısızlıkta DB ve Storage tutarlı kalsın (yetim dosya bırakma).

### (ii) Performans ve Hız
- [x] **Ana odak.** Yükleme öncesi istemci tarafında uzun kenar ≤ 2048 px'e küçültme (zorunlu).
- [x] Önizlemeler sunucuda üretilen küçük kopya olsun ve `unoptimized` gösterilsin; tam boyut yalnızca gerektiğinde.
- [x] Birden fazla dosya paralel ama sınırlı eşzamanlılıkla (örn. 2–3) yüklensin.

### (iii) Kullanıcı Deneyimi (UX)
- [x] **Ana odak.** Yükleme öncesi format, boyut, adet ve gizlilik açıklaması gösterilsin; fotoğrafın AI servisine gönderileceği ve plaka/yüz/adres uyarısı yer alsın (K-05).
- [x] Dosya başına ilerleme, iptal, hata ve yeniden deneme; bir dosyanın hatası diğerlerini durdurmasın.
- [ ] Mobilde kamera ve galeri seçimi gerçek cihazda denensin. *(Gerçek telefon yok; yalnızca 360 px dokunmatik taklidiyle denendi.)*

### (iv) Front-End Tasarım Kalitesi
- [x] Fotoğraf ızgarası sabit en-boy oranlı, tutarlı boşluklu; seçili/hatalı/yükleniyor durumları aynı görsel dilde.
- [x] Sürükle-bırak alanı masaüstünde, büyük dokunma alanı mobilde.

**Gizlilik:** Gerçek kullanıcı verisi, parola, API anahtarı veya gizli token'ı kodda, logda veya örnek dosyada tutma.

## Kapsam dışı / faza özel uyarı
Dosya upload işlemini public URL üzerinden yapma. Dosya içeriğini doğrula; görselleri mümkünse metadata temizliği/yeniden encode ile normalize et. Güvenilir image processing paketi gerekirse önce gerekçelendir.

## Claude Code'a verilecek prompt

```text
Yalnızca FAZ-06-fotograf-yukleme-ve-depolama dosyasında tanımlanan FAZ-06 kapsamını uygula.

Önce aktif faz dosyasını ve `ROADMAP.md` içindeki bağımlılıklarını oku. `PROJE_BILGISI.md` ve `TEKNOLOJI_KARARLARI.md` dosyalarına yalnızca bu faz için gereken kararları doğrulamak üzere başvur. `.claude/rules/` kuralları otomatik uygulanır; tüm roadmap dosyalarını veya önceki sohbetleri tekrar bağlama yükleme.

Mevcut dosyaları, git durumunu ve kullanıcı değişikliklerini incele. Ön koşul eksikse durup nedeni açıkla. Sadece aktif fazın görevlerini yap; kapsamı genişletme ve sonraki fazın koduna geçme. Belirsiz kararı varsayım olarak işaretle.

Uygun testleri çalıştır; çalıştırılmayan testi başarılı gösterme. Mevcutsa `lint`, `typecheck`, test ve `build` komutlarını kullan; eksik script uydurma.

Faz dosyasındaki “4 Temel İlke Kontrolü” maddelerini (Güvenlik, Performans, UX, Front-End Tasarım) görevin parçası say.

Sonuçta değişen dosyaları, çalıştırılan komutların gerçek çıktılarını, kabul kriterlerine ait kanıtları, her ilke için “karşılandı / kısmen / uygulanmadı + kanıt” içeren 4 ilke raporunu ve açık riskleri raporla. Kanıtlanmayan checkbox'ı işaretleme ve fazı kendiliğinden kapatma.
```

## Faz sonu notu

- Tamamlanma tarihi: Uygulama 22.12.2026; faz kapanmadı, denetim bekliyor
- Dal: `faz-06`
- Test sonucu: `lint`, `format:check`, `typecheck`, `build` geçti; Vitest 184/184, veritabanı testleri 93/93, Playwright 109/109 (yerel Supabase); veritabanı tipleri şemayla aynı; `npm audit` 0 bulgu; tarayıcı dosyalarında sır taraması 0 dosya.
- Claude denetimi: Bekliyor
- Kabul kriteri kanıtları:
  - Desteklenmeyen tür, aşırı boyut, fazla dosya: `tests/unit/photo-processing.test.ts`, `tests/db/photos.test.ts` (aynı anda 8 istekten 6'sı kaydedildi), `tests/e2e/foto.spec.ts`
  - Başkasının dosyası: `photos.test.ts` ve `foto.spec.ts` (404 / 401), `storage.test.ts`
  - Private bucket ve en fazla 600 saniyelik bağlantı: `photos.test.ts`
  - Hata ekranı kilitlemez: `foto.spec.ts` (bozuk dosya, kopan bağlantı, iptal, biten oturum)
- 4 ilke raporu (Güvenlik / Performans / UX / Tasarım):
  - Güvenlik: karşılandı — imza, boyut, piksel, adet, sahiplik ve taslak kontrolü sunucuda; EXIF/GPS silinir; yarım kalan yükleme temizlenir. Bulutta denenmedi.
  - Performans: karşılandı — taslak sayfası 163,9 KB JS, Lighthouse 99–100, CLS 0 (yerel). `/analizler/yeni` üç ölçümün birinde LCP 2,91 sn verdi; diğer ikisi 0,77 sn.
  - UX: kısmen — dosya başına ilerleme, iptal, yeniden deneme ve gizlilik bilgisi var. Gerçek telefonda kamera ve galeri denenmedi.
  - Tasarım: karşılandı — 360/768/1280 ve karanlık görüntüler (`tests/visual/ekranlar/fotograf-ekle*`); yeni token ve keyfi değer yok.
- İlke çatışması ve seçilen çözüm:
  - CSP dış görsele kapalıydı. Yalnızca fotoğraf bucket'ının imzalı bağlantı yolu açıldı; Supabase'in tamamı değil (Güvenlik > Performans).
  - Dosya sunucuya ulaştıktan sonra "İptal et" kapanır; fotoğraf bitince silinebilir. Böylece iptal edildi sanılan fotoğraf kaydedilmez (Güvenlik > UX).
- Migration: `20261222141500_draft_only_photos.sql` yerelde uygulandı. **Buluttaki Supabase'e uygulanmadı;** denetimden sonra uygulanmalı ve dosya adındaki sayı buluttaki sürümle eşitlenmelidir (`docs/VERITABANI.md`).
- Açık riskler:
  - Gerçek telefonda kamera/galeri denemesi eksik. Telafi: yayın çalışınca (FAZ-11) veya aynı ağdaki telefondan yerelde denenir.
  - "Analizi başlat" FAZ-07'ye kadar kapalıdır ve nedeni yazar.
  - Taslağı olan motosiklet silinemez (K-13); taslak silme FAZ-09'dadır. Kullanıcı o zamana kadar taslağı kaldıramaz.
  - Sunucu dosya yazımı ile kayıt arasında durursa sahipsiz dosya kalabilir; FAZ-09 görevine yazıldı.
  - Taslak sayfasında JS payı 6,1 KB kaldı; FAZ-07 bu sayfaya kod eklerken ölçülmelidir.
  - `/analizler/yeni` LCP sapmasının nedeni araştırılmadı; FAZ-10'da yeniden ölçülmelidir.
