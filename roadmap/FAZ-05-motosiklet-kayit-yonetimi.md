# FAZ-05 — Motosiklet kayıt yönetimi

**Durum:** Tamamlandı  
**Ön koşul:** FAZ-04  
**Kapsam:** Yalnızca bu faz. Sonraki faza ait geliştirmeyi başlatma.

## Amaç
Bu fazın amacı: motosiklet kayıt yönetimi adımını kontrollü ve test edilebilir şekilde tamamlamak.

## Yapılacaklar
- [x] Yeni motosiklet/scooter kayıt formunu oluştur. → Kanıt: `motorcycle-form.tsx`, `/motosikletler/yeni`; `motosiklet.spec.ts` "ekle, gör, düzenle, sil"
- [x] Marka, model, yıl, kilometre, motor tipi, fiyat, para birimi ve notları doğrula. → Kanıt: `motorcycle-schema.ts`; `motorcycle-schema.test.ts`
- [x] Kullanıcının kendi kaydını listeleme, görüntüleme, düzenleme ve silme işlemlerini ekle. → Kanıt: `motorcycle-service.ts`, `motosikletler/`; `motorcycles.test.ts` "kendi kaydı"
- [x] Sayfalama veya makul liste limiti kullan. → Kanıt: sayfa başına 20; `motorcycles.test.ts` ve `motosiklet.spec.ts` (21 kayıt)
- [x] Boş liste, form hatası, başarı ve silme onayı durumlarını oluştur. → Kanıt: `motosiklet.spec.ts`
- [x] Tüm sorgularda owner scope ve RLS korumasını koru. → Kanıt: her sorguda `owner_id` koşulu + `createUserClient`; `motorcycles.test.ts` "başkasının kaydı" (iki kipte: servis ve RLS)

## Üretilecek çıktılar
- Motosiklet CRUD servisleri ve sayfaları
- Zod şemaları
- CRUD testleri

## Kabul kriterleri
- [x] Kullanıcı kendi kaydını oluşturup düzenleyebilir ve silebilir. → Kanıt: `motosiklet.spec.ts` "ekle, gör, düzenle, sil"
- [x] Başka kullanıcı ID'si gönderilerek kayıt değiştirilemez. → Kanıt: `motosiklet.spec.ts` T-01: istek gövdesindeki kimlik kurbanınkiyle değiştirildi, kayıt aynı kaldı
- [x] Yıl/km/fiyat için negatif veya mantıksız değerler engellenir. → Kanıt: `motorcycle-schema.test.ts`, `motosiklet.spec.ts` "mantıksız değerler"
- [x] Mobil form kullanımında temel alanlar rahatça doldurulur. → Kanıt: e2e testleri 360 px dokunmatik profilde de çalıştı; 44 px hedef ve taşma kontrolü `ekranlar.spec.ts`. Gerçek telefonda denenmedi

## 4 Temel İlke Kontrolü (bu faza özel)
Genel kurallar: `docs/DORT_TEMEL_ILKE.md` ve `.claude/rules/`. Çatışmada öncelik: Güvenlik → Performans → UX → Tasarım.

### (i) Güvenlik
- [x] **Ana odak.** Oluşturma/düzenleme/silme işlemlerinde `owner_id` her zaman oturumdan alınsın; istemciden gelen ID'ye güvenilmesin. → Kanıt: `motosikletler/actions.ts` (`requireUser`); formdaki `owner_id` yok sayılır (`motorcycle-schema.test.ts`)
- [x] Zod şeması: yıl, km, fiyat için alt/üst sınır; metin alanlarında uzunluk sınırı. → Kanıt: K-24; `motorcycle-schema.test.ts`
- [x] Negatif test: başka kullanıcının kayıt ID'siyle düzenleme/silme denemesi reddedilsin. → Kanıt: `motorcycles.test.ts`, `motosiklet.spec.ts`
- [x] İlan URL'si sunucudan ziyaret edilmesin (SSRF/scraping yok). → Kanıt: `motorcycles.test.ts`: sunucunun bütün istekleri yalnızca Supabase'e gitti; `javascript:` ve iç adresler reddedildi

### (ii) Performans ve Hız
- [x] Liste sayfalı (≤ 20 kayıt), yalnızca gereken sütunlar seçili. → Kanıt: tek sorgu, notlar listede yok: `motorcycles.test.ts`
- [x] Mutation sonrası yalnızca ilgili route `revalidatePath` ile yenilensin. → Kanıt: `actions.ts` → `refresh()`: liste, ayrıntı, yeni analiz
- [x] Yükleniyor iskeletinden içeriğe geçişte CLS ≤ 0,1 (denetim bulgusu). → Kanıt: `yavas-veritabani.spec.ts`: 0, 3 ve 20 kayıt, 360/412/1280 px; önce en çok 0,237, sonra 0

### (iii) Kullanıcı Deneyimi (UX)
- [x] **Ana odak.** Form mantıklı gruplara bölünsün; km/fiyat `inputmode="numeric"` ve `tr-TR` biçiminde. → Kanıt: iki grup; 12500 → 12.500: `motosiklet.spec.ts`
- [x] Hata sonrası girilen veri korunsun; silmede neyin silineceğini söyleyen onay iletişim kutusu. → Kanıt: `motosiklet.spec.ts` (sunucu hatası, bağlantı kesilmesi, JavaScript'siz; silme penceresi motosikletin adını yazar)
- [x] Boş liste ekranı “İlk motosikletini ekle” eylemi sunsun. → Kanıt: `motosikletler-bos-*.png`, `motosiklet.spec.ts`

### (iv) Front-End Tasarım Kalitesi
- [x] Liste mobilde kart, masaüstünde düzenli ızgara/tablo düzeninde. → Kanıt: `motosikletler-360/768/1280.png`
- [x] Form bileşenleri `src/components/ui`'den; yeni varyant gerekiyorsa token ve dokümanla birlikte eklensin. → Kanıt: `field.tsx`, `form-section.tsx`; `docs/UI_UX_NOTES.md` Bölüm 3; keyfi değer taraması 0 satır

**Gizlilik:** Gerçek kullanıcı verisi, parola, API anahtarı veya gizli token'ı kodda, logda veya örnek dosyada tutma.

## Kapsam dışı / faza özel uyarı
Kayıt işlemlerini UI bileşenine gömme; servis katmanında doğrula. İlan URL değerini otomatik ziyaret etme veya scraping yapma.

## Claude Code'a verilecek prompt

```text
Yalnızca FAZ-05-motosiklet-kayit-yonetimi dosyasında tanımlanan FAZ-05 kapsamını uygula.

Önce aktif faz dosyasını ve `ROADMAP.md` içindeki bağımlılıklarını oku. `PROJE_BILGISI.md` ve `TEKNOLOJI_KARARLARI.md` dosyalarına yalnızca bu faz için gereken kararları doğrulamak üzere başvur. `.claude/rules/` kuralları otomatik uygulanır; tüm roadmap dosyalarını veya önceki sohbetleri tekrar bağlama yükleme.

Mevcut dosyaları, git durumunu ve kullanıcı değişikliklerini incele. Ön koşul eksikse durup nedeni açıkla. Sadece aktif fazın görevlerini yap; kapsamı genişletme ve sonraki fazın koduna geçme. Belirsiz kararı varsayım olarak işaretle.

Uygun testleri çalıştır; çalıştırılmayan testi başarılı gösterme. Mevcutsa `lint`, `typecheck`, test ve `build` komutlarını kullan; eksik script uydurma.

Faz dosyasındaki “4 Temel İlke Kontrolü” maddelerini (Güvenlik, Performans, UX, Front-End Tasarım) görevin parçası say.

Sonuçta değişen dosyaları, çalıştırılan komutların gerçek çıktılarını, kabul kriterlerine ait kanıtları, her ilke için “karşılandı / kısmen / uygulanmadı + kanıt” içeren 4 ilke raporunu ve açık riskleri raporla. Kanıtlanmayan checkbox'ı işaretleme ve fazı kendiliğinden kapatma.
```

## Faz sonu notu

- Tamamlanma tarihi: 22.12.2026
- PR: https://github.com/atesardavas/MotoLens/pull/7
- Dal: `faz-05`; kod commit'i `affd5dc`; denetim düzeltmesi `a629dde`
- Test sonucu: `lint`, `format:check`, `typecheck`, `build` geçti; Vitest 173/173, veritabanı testleri 78/78, Playwright 95/95 (yerel Supabase; 3'ü geciktirilmiş veritabanıyla); veritabanı tipleri şemayla aynı; `npm audit` 0 bulgu; tarayıcı dosyalarında sır taraması 0 dosya.
- Claude denetimi: İlk denetim `BLOKE` (`1d1c4bf`): veritabanı yavaşken CLS bütçesi aşılıyordu. Düzeltildi. İkinci denetim (ayrı oturum, `6038ec5`): `GEÇİŞE HAZIR`; düzeltme geri alınınca yeni testin kaldığı da doğrulandı. İki P2 notu `docs/PERFORMANS_VE_UX_HEDEFLERI.md`'ye yazıldı
- 4 ilke raporu (Güvenlik / Performans / UX / Tasarım):
  - Güvenlik: karşılandı — sahiplik serviste ve RLS'te; iki kullanıcılı, değiştirilmiş istekli ve oturumsuz testler geçti. Bulutta denenmedi.
  - Performans: karşılandı — JS en çok 154,7 KB, Lighthouse 93–99 (yerel), listede tek sorgu, veritabanı yavaşken de CLS 0. Yayındaki süre ölçülmedi.
  - UX: karşılandı — alan hatası, bağlantı kesilmesi, JavaScript'siz ekleme, boş liste, silme onayı denendi. Ekran okuyucu ve gerçek telefon denenmedi.
  - Tasarım: karşılandı — 360/768/1280 ve karanlık görüntüler; yeni token yok.
- İlke çatışması ve seçilen çözüm:
  - Ayrıntı sayfasında yükleniyor iskeleti yok: iskelet önce gönderilirse bulunamayan kayıt 404 yerine 200 döner (Güvenlik > UX).
  - Kısa sayfalarda alt bilgi kaydırınca görünür: `<main>` bir ekran boyu olunca yüklenirken kayma olmaz (Performans > Tasarım). Ekspertiz uyarısı raporun içinde ayrıca durur.
- Migration: gerekmedi; buluttaki Supabase'e bir şey uygulanmadı.
- Açık riskler:
  - Analizi olan motosikleti silmek için önce analiz silinmelidir; analiz silme ekranı FAZ-09'dadır. Şu an uygulamadan analiz oluşturulamadığı için kullanıcı bununla karşılaşmaz.
  - Form sınırları ve para birimi listesi varsayımdır (K-24).
  - Silme düğmesi JavaScript ister; JavaScript yüklenmezse çalışmaz.
  - Form doldurulurken oturum biterse kullanıcı girişe gider ve yazdıkları kaybolur.
  - Yayında giriş çalışmadığı için (FAZ-11) bu ekranlar yalnızca yerelde denendi.
