# FAZ-06 — Fotoğraf yükleme ve depolama

**Durum:** Tamamlandı  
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
- [ ] Mobilde kamera ve galeri seçimi gerçek cihazda denensin. *(Yapılmadı; kullanıcı onayıyla 23.12.2026'da FAZ-11'e taşındı. Yalnızca 360 px dokunmatik taklidiyle denendi.)*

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

- Tamamlanma tarihi: 23.12.2026 (uygulama ve denetim düzeltmesi 22.12.2026)
- PR: https://github.com/atesardavas/MotoLens/pull/8
- Dal: `faz-06`; denetim düzeltmesi `775a67f` – `22a99fd`
- Test sonucu: `lint`, `format:check`, `typecheck`, `build` geçti; Vitest 184/184, veritabanı testleri 99/99, Playwright 129/129 (yerel Supabase; `22a99fd`); veritabanı tipleri şemayla aynı; `npm audit` 0 bulgu; tarayıcı dosyalarında sır taraması 0 dosya.
- Claude denetimi: İlk denetim (ayrı oturum, `65f0443`): `BLOKE`. İkinci denetim (ayrı oturum, `dbf0213`): `GEÇİŞE HAZIR`; aşağıdaki bulguların hepsi kapandı. İkinci denetimde Playwright ilk koşuda 128/129, ikinci koşuda 129/129 geçti; kalan test (`hesap.spec.ts`, 5 yanlış şifre) FAZ-06'dan önce vardı ve FAZ-10'a yazıldı. İlk denetimin bulguları ve düzeltmeleri (her biri için önce başarısız olan test yazıldı):

  | Öncelik | Bulgu | Düzeltme | Test |
  |---|---|---|---|
  | P1 | Geri tuşundan sonra liste eski kalıyordu | Next.js geri ve ileri tuşunda sayfayı önbellekten açar. Ekran son görünen listeyi hatırlar, sonra sunucudan yeniler | `foto.spec.ts`: ekleme, silme, başka yerde silme, yenileme sırasında yükleme ve önizleme, bağlantı yokken (360 ve 1280 px) |
  | P2 | Bozuk dosya yer kaplarken "bir fotoğrafı sil" yazıyordu | "Boş yer kalmadı" ve yüklenemeyen dosyayı kaldırma önerisi; telefonda da görünür | `foto.spec.ts` |
  | P2 | "Tekrar dene"den sonra focus kayboluyordu | Odaktaki düğme veya seçici kapanınca ya da kaybolunca focus "Fotoğrafların" başlığına geçer | `foto.spec.ts` (4 senaryo) |
  | P2 | Aynı yükleme kimliği aynı anda gelince ikinci istek 409 alıyordu | Kimlik çakışması sıra çakışmasından ayrıldı; aynı analizdeki fotoğraf döner, fazla dosyalar silinir. Başkasının kimliği bilgi vermez | `photos.test.ts` |
  | P2 | Aynı anda birden fazla taslak açılıyordu | Motosiklet başına tek taslak kuralı veritabanında (yeni migration) | `photos.test.ts`, `rules.test.ts` |

- Kabul kriteri kanıtları:
  - Desteklenmeyen tür, aşırı boyut, fazla dosya: `tests/unit/photo-processing.test.ts`, `tests/db/photos.test.ts` (aynı anda 8 istekten 6'sı kaydedildi), `tests/e2e/foto.spec.ts`
  - Başkasının dosyası: `photos.test.ts` ve `foto.spec.ts` (404 / 401), `storage.test.ts`
  - Private bucket ve en fazla 600 saniyelik bağlantı: `photos.test.ts`
  - Hata ekranı kilitlemez: `foto.spec.ts` (bozuk dosya, kopan bağlantı, iptal, biten oturum)
- 4 ilke raporu (Güvenlik / Performans / UX / Tasarım):
  - Güvenlik: karşılandı — imza, boyut, piksel, adet, sahiplik ve taslak kontrolü sunucuda; EXIF/GPS silinir; yarım kalan yükleme temizlenir. Bulutta denenmedi.
  - Performans: kısmen — taslak sayfası 164,2 KB JS, Lighthouse 97–99, CLS 0 (yerel, düzeltmeden sonra). `/analizler/yeni` LCP bütçesini aralıklı aşıyor (denetimde 13 ölçümün 4'ü); FAZ-06'dan önce de vardı, FAZ-10 görevidir.
  - UX: kısmen — dosya başına ilerleme, iptal, yeniden deneme ve gizlilik bilgisi var. Gerçek telefonda kamera ve galeri denenmedi.
  - Tasarım: karşılandı — 360/768/1280 ve karanlık görüntüler (`tests/visual/ekranlar/fotograf-ekle*`); yeni token ve keyfi değer yok.
- İlke çatışması ve seçilen çözüm:
  - CSP dış görsele kapalıydı. Yalnızca fotoğraf bucket'ının imzalı bağlantı yolu açıldı; Supabase'in tamamı değil (Güvenlik > Performans).
  - Dosya sunucuya ulaştıktan sonra "İptal et" kapanır; fotoğraf bitince silinebilir. Böylece iptal edildi sanılan fotoğraf kaydedilmez (Güvenlik > UX).
  - Yenileme yalnızca geri dönülünce yapılır, her yüklemeden sonra değil: `router.refresh()` ağ hatası alırsa Next.js sayfayı baştan açar ve süren yüklemeler kaybolurdu (UX).
- Migration: `20261223084505_draft_only_photos.sql` ve `20261223084533_one_draft_per_motorcycle.sql` 23.12.2026'da buluttaki Supabase'e uygulandı. Öncesinde bulutta çift taslak olmadığı görüldü; dosya adları buluttaki sürümlerle aynıdır. Fotoğraf yükleme bulutta denenmedi (yayında giriş FAZ-11'e kadar çalışmaz).
- Açık riskler:
  - Gerçek telefonda kamera/galeri denemesi eksik. Telafi: FAZ-11'de HTTPS'li yayında denenir. Yereldeki `http://<yerel IP>` adresinden denenemez; tarayıcı orada yüklemenin kullandığı `crypto.randomUUID` işlevini sunmaz.
  - 6 dosya daha yüklenirken kısa süre "6 fotoğraf sınırına ulaştın" ve "Yer açmak için bir fotoğrafı sil" yazar; yükleme bitince doğrudur.
  - "Analizi başlat" FAZ-07'ye kadar kapalıdır ve nedeni yazar.
  - Taslağı olan motosiklet silinemez (K-13); taslak silme FAZ-09'dadır. Kullanıcı o zamana kadar taslağı kaldıramaz.
  - Sunucu dosya yazımı ile kayıt arasında durursa sahipsiz dosya kalabilir; FAZ-09 görevine yazıldı.
  - Taslak sayfasında JS payı 5,8 KB kaldı; FAZ-07 bu sayfaya kod eklerken ölçülmelidir.
  - `/analizler/yeni` LCP aşımının nedeni araştırılmadı; FAZ-10 görev listesine eklendi.
  - Geri dönülen sayfa yenilenirken bağlantı zayıfsa tarayıcı sayfayı baştan açar. Bağlantı tümüyle kesikse yenileme denenmez ve son görünen liste durur.
  - Fotoğraf silinirken analiz başlatılırsa kayıt dosyasız kalabilir. Analiz henüz başlatılamadığı için bugün oluşmaz; FAZ-07 görevine yazıldı.
