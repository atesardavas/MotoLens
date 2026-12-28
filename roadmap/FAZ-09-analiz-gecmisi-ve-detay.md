# FAZ-09 — Analiz geçmişi ve detay

**Durum:** Tamamlandı  
**Ön koşul:** FAZ-08  
**Kapsam:** Yalnızca bu faz. Sonraki faza ait geliştirmeyi başlatma.

## Amaç
Bu fazın amacı: analiz geçmişi ve detay adımını kontrollü ve test edilebilir şekilde tamamlamak.

## Yapılacaklar
- [x] Kullanıcının analizlerini tarih sırasıyla listele.
- [x] Durum, araç bilgisi ve oluşturulma tarihini göster.
- [x] Rapor detayına erişim ekle.
- [x] Geçmişteki risk rozeti raporla aynı olsun: zayıf fotoğrafla "düşük risk", "yetersiz kanıt" yazılır (K-41, `readReport`).
- [x] `/analizler/ornek-*` sayfalarını ve kalan mock raporu kaldır (FAZ-08'den devir).
- [x] Başarısız analizler için durum ve tekrar deneme akışı sun.
- [x] Kullanıcının analizini silmesini ve ilişkili fotoğrafların temizlenmesini sağla.
- [x] Taslakları geçmişte "Devam et / Sil" ile göster (K-27).
- [x] Silmede dosyaları kayıttan değil Storage klasöründen (`sahip/analiz/`) listele; yarım kalmış yüklemenin dosyası da silinsin.
- [x] Analizi olan motosikleti silen sunucu servisini ekle: önce Storage dosyaları, sonra analizler, en son motosiklet; bir adım başarısızsa sonraki adıma geçilmez ve tekrar denenebilir (K-13). FAZ-05'te bu silme yalnızca engellenir ve nedeni yazılır.
- [x] Süresi geçen `pending`/`processing` kaydını geçmişte ve detayda `failed` göster, "Tekrar dene" sun (K-03, `docs/MIMARI_OZET.md` → Bölüm 4).
- [x] Hesap silmeyi ekle: şifreyi yeniden iste, önce Storage fotoğrafları, sonra hesap ve bağlı DB kayıtları (K-04).
- [x] Boş geçmiş, yükleniyor ve hata durumlarını ele al.

## Üretilecek çıktılar
- Analiz geçmişi sayfası
- Analiz detay ve silme akışı
- Geçmiş sorgu testleri

## Kabul kriterleri
- [x] Kullanıcı yalnızca kendi analizlerini listeler ve açar.
- [x] Silinen analiz yeniden görüntülenemez; ilişkili dosyalar da temizlenir.
- [x] Hesap silindiğinde kullanıcının DB kayıtları ve Storage dosyaları kalmaz; dosya silinemezse hesap silinmez ve tekrar denenebilir.
- [x] Büyük geçmişte sorgu sayfalama/limit kullanır.
- [x] Draft/pending/processing/failed durumları kullanıcıya anlaşılırdır.

## 4 Temel İlke Kontrolü (bu faza özel)
Genel kurallar: `docs/DORT_TEMEL_ILKE.md` ve `.claude/rules/`. Çatışmada öncelik: Güvenlik → Performans → UX → Tasarım.

### (i) Güvenlik
- [x] **Ana odak.** Kullanıcı yalnızca kendi analizlerini listeler/açar/siler (negatif test).
- [x] Silme: DB kaydı + Storage nesneleri birlikte; hata durumunda telafi ve tekrar deneme; silinen veri tekrar görünmez.
- [x] Hesap silme yalnızca oturum sahibinin kendi hesabında çalışır; şifre yeniden istenir (negatif test).

### (ii) Performans ve Hız
- [x] **Ana odak.** Geçmiş listesi sayfalı (≤ 20), yalnızca gereken sütunlar, `created_at` indeksli.
- [x] Liste küçük önizleme görselleri kullanır; tam boyut görsel yüklenmez.
- [x] Processing durumundaki kayıtlar için akıllı aralıklı durum sorgusu; sayfa görünmezken durdurulsun.

### (iii) Kullanıcı Deneyimi (UX)
- [x] **Ana odak.** Draft/pending/processing/failed durumları anlaşılır metin ve ikonla.
- [x] Boş geçmiş ekranı “Yeni analiz başlat” eylemi sunsun.
- [x] Silme onayı neyin (rapor + fotoğraflar) kalıcı silineceğini açıkça yazsın.

### (iv) Front-End Tasarım Kalitesi
- [x] Durum rozetleri anlamsal renk tokenlarıyla; liste mobilde kart düzeninde.
- [x] Ekran görüntüleri güncellensin.

**Gizlilik:** Gerçek kullanıcı verisi, parola, API anahtarı veya gizli token'ı kodda, logda veya örnek dosyada tutma.

## Kapsam dışı / faza özel uyarı
Sadece UI'dan silmek yeterli değildir. DB ve Storage temizliği için hata yönetimli sunucu işlemi kur; başarısız temizliği logla ama kişisel veri yazma.

## Claude Code'a verilecek prompt

```text
Yalnızca FAZ-09-analiz-gecmisi-ve-detay dosyasında tanımlanan FAZ-09 kapsamını uygula.

Önce aktif faz dosyasını ve `ROADMAP.md` içindeki bağımlılıklarını oku. `PROJE_BILGISI.md` ve `TEKNOLOJI_KARARLARI.md` dosyalarına yalnızca bu faz için gereken kararları doğrulamak üzere başvur. `.claude/rules/` kuralları otomatik uygulanır; tüm roadmap dosyalarını veya önceki sohbetleri tekrar bağlama yükleme.

Mevcut dosyaları, git durumunu ve kullanıcı değişikliklerini incele. Ön koşul eksikse durup nedeni açıkla. Sadece aktif fazın görevlerini yap; kapsamı genişletme ve sonraki fazın koduna geçme. Belirsiz kararı varsayım olarak işaretle.

Uygun testleri çalıştır; çalıştırılmayan testi başarılı gösterme. Mevcutsa `lint`, `typecheck`, test ve `build` komutlarını kullan; eksik script uydurma.

Faz dosyasındaki “4 Temel İlke Kontrolü” maddelerini (Güvenlik, Performans, UX, Front-End Tasarım) görevin parçası say.

Sonuçta değişen dosyaları, çalıştırılan komutların gerçek çıktılarını, kabul kriterlerine ait kanıtları, her ilke için “karşılandı / kısmen / uygulanmadı + kanıt” içeren 4 ilke raporunu ve açık riskleri raporla. Kanıtlanmayan checkbox'ı işaretleme ve fazı kendiliğinden kapatma.
```

## Faz sonu notu

- Tamamlanma tarihi: 28.12.2026
- PR: https://github.com/atesardavas/MotoLens/pull/11
- Dal: `faz-09`
- Test sonucu (yerel Supabase): `lint`, `format:check`, `typecheck`, `build` geçti; Vitest 240/240, veritabanı testleri 152/152, Playwright 168 geçti, 3 atlandı (geniş ekran testinin mobil kopyası); `npm audit` 0 bulgu; tarayıcı dosyalarında sır taraması 0 dosya. Vitest sayısı 246'dan düştü: kaldırılan prototip durumunun 6 testi silindi. Gerçek AI çağrısı yapılmadı.
- Claude denetimi: Ayrı oturum, `1f8f2fc`: `GEÇİŞE HAZIR`. P0/P1 yok, 3 adet P2: iki belge düzeltmesi yapıldı, "siliniyor" işaretinin dar çakışması FAZ-10'a yazıldı.
- Kanıtlar:
  - Liste yalnızca sahibine açık, 20'şer, kayıt sayısından bağımsız en fazla 2 veritabanı sorgusu; rapor sütunu çekilmiyor; risk raporla aynı (K-41): `tests/db/history.test.ts`
  - Bütün durumlar, taslağa devam, tekrar deneme, kendiliğinden yenilenme, sayfalama: `tests/e2e/gecmis.spec.ts`
  - Silme: kayıt + bütün dosyalar (kaydı olmayan, alt klasördeki ve 100'den fazla dosya dahil), listeleme / dosya / kayıt hatasında kaydın kalması ve yeniden deneme: `tests/db/deletion.test.ts`
  - Çalışan analizin silinmesi, silme–başlatma ve silme–yükleme çakışması, günlük hakkın geri gelmemesi: `tests/db/analysis.test.ts`, `tests/db/deletion.test.ts`
  - Motosikletin analizleriyle silinmesi (K-13): `tests/db/deletion.test.ts`, `tests/e2e/motosiklet.spec.ts`
  - Hesap silme: yanlış / boş / başkasının şifresi, deneme sınırı, formda gönderilen başka kimlik, Storage ve hesap silme hatası, oturumun kapanması, başka hesaba dokunulmaması: `tests/db/deletion.test.ts`, `tests/e2e/gecmis.spec.ts`
  - Olumsuz testler (oturumsuz, başkasının kaydı, değiştirilmiş istek): aynı dosyalar
- 4 ilke raporu (Güvenlik / Performans / UX / Tasarım):
  - Güvenlik: karşılandı — sahiplik serviste ve okumada RLS ile, yazmada her sorguda sahip koşulu; loglarda kimlik, e-posta, şifre yok (testli).
  - Performans: kısmen — sorgu, sayfalama ve JS bütçesi (en çok 167,8 KB) karşılandı; LCP bazı ölçümlerde 2,5 sn'yi aştı (`docs/PERFORMANS_VE_UX_HEDEFLERI.md`).
  - UX: karşılandı — 5 durum, onay metni, focus, klavye; ekran okuyucu denenmedi.
  - Tasarım: karşılandı — yeni token yok; mobilde kart; görüntüler `tests/visual/ekranlar/`.
- İlke çatışması ve seçilen çözüm: Analiz sayfasında yükleniyor iskeleti yok; bulunamayan kayıt gerçek 404 dönsün diye (Güvenlik > UX).
- Açık riskler:
  - LCP dalgalanması `/panel`, `/analizler` ve `/profil` sayfalarında da görüldü; nedeni kanıtlanmadı. FAZ-10'da çözülecek.
  - Silme ile "Tekrar dene" çok dar bir anda çakışırsa kayıt yeniden başlayabilir (denetim P2; FAZ-10).
  - Silinen hesabın başka cihazda açık kalan oturumu en fazla 1 saat boş ekran gösterebilir (`docs/TEHDIT_MODELI.md`).
  - Listedeki risk, kayıtlı raporun yalnızca iki alanından okunur. Başka alanı bozuk bir kayıt listede risk gösterir, açılınca "Bu rapor gösterilemiyor" yazar.
  - Ana sayfadaki "henüz gerçek analiz yapılamıyor" uyarısı yayında anahtar girilene kadar doğrudur; FAZ-11'de değiştirilmeli.
  - Yayında denenmedi.
