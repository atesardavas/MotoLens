# FAZ-11 — Yayınlama ve PWA

**Durum:** Tamamlandı (29.12.2026)  
**Ön koşul:** FAZ-10  
**Kapsam:** Yalnızca bu faz. Sonraki faza ait geliştirmeyi başlatma.

> **Ödev kapsamı (K-38):** Bu fazın hangi işlerinin ödevden sonraya kaldığı `docs/ODEV_PLANI.md` içindedir. Ertelenen madde fazın kapanmasını engellemez; faz sonu notuna "ertelendi" yazılır.

## Amaç
Bu fazın amacı: yayınlama ve pwa adımını kontrollü ve test edilebilir şekilde tamamlamak.

## Yapılacaklar
- [ ] FAZ-01'deki deneme yayınının Vercel projesini üretime göre yapılandır.
- [x] Üretim ve geliştirme env değişkenlerini ayır. (Yalnızca Production, K-56)
- [ ] Supabase redirect URL, Auth e-posta (A-17 kararına göre) ve storage ayarlarını üretime göre yapılandır.
- [ ] **Ertelenen kullanıcı adımları (22.12.2026, FAZ-04'ten; faz başında kullanıcıya hatırlat):** ayrıntı `docs/KIMLIK_DOGRULAMA.md` Bölüm 3.
  - [x] Supabase Site URL ve Email ayarları (doğrulama zorunlu, en az 8 karakter, güvenli şifre değişikliği)
  - [ ] Özel e-posta servisi (SMTP), sonra iki e-posta şablonu
  - [x] Vercel'de `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`
  - [ ] Yayında kayıt, doğrulama, giriş ve şifre sıfırlama denemesi
- [ ] **FAZ-06'dan taşındı (kullanıcı kararı, 23.12.2026):** Gerçek telefonda kamera ve galeriden fotoğraf seçip yüklemeyi dene. HTTPS'li yayın gerekir; yerel IP adresinde çalışmaz.
- [x] **FAZ-10'dan:** `start_analysis_rejects_deleting` migration'ı kullanıcı onayıyla 28.12.2026'da buluta uygulandı; dosya adı buluttaki sürümle aynı (`20261228232925`) (K-52).
- [x] **FAZ-10'dan (isteğe bağlı, kullanıcı onayı ister):** Buluttaki `public.rls_auto_enable()` fonksiyonunun tanımını oku; API rollerinin çağırma iznini kaldır (`docs/TEST_RAPORU.md` Bölüm 3). → 29.12.2026: kullanıcı onayıyla kaldırıldı (`docs/SON_KONTROL_RAPORU.md`)
- [x] FAZ-10 denetimi (P2, isteğe bağlı): `tests/slow-supabase.ts` `profiles` sorgusunu da geciktirsin ve `yavas-veritabani.spec.ts` `/profil` sayfasını da denesin.
- [x] FAZ-10 denetimi (P2, isteğe bağlı): `js-butcesi.spec.ts` taslak, motosiklet ayrıntı, düzenleme ve `/dogrulama-gonder` sayfalarını da ölçsün; açılan son adresi denetlesin.
- [ ] Yayında LCP ölç: veritabanı uzaktayken de başlık hemen görünmeli (K-53).
- [x] Domain, HTTPS, hata izleme ve temel log yaklaşımını belirle. (`docs/YAYINLAMA.md`; alan adı: K-60)
- [x] PWA manifest ve uygun ikonları ekle; servis worker önbelleğini dikkatli tasarla. (Service worker yok: K-38, K-55)
- [x] Kullanıcıya özel raporları ve API yanıtlarını herkese açık cache etme.
- [x] Üretim smoke testleri ve rollback notları yaz. (Yerelde 8/8; canlıda oturumsuz kısım 6/6, oturumlu kısım çalıştırılmadı)
- [ ] KVKK/gizlilik/aydınlatma ve veri silme süreçlerini yayın öncesi uzman kontrolüne sun; görüş alınmadan gerçek kullanıcı kabul etme (K-05). **Uzman görüşü ertelendi (K-38)**; `/gizlilik` sayfası eklendi (K-57).

## Üretilecek çıktılar
- Yayınlama talimatı
- PWA manifest ve ikon varlıkları
- Üretim kontrol listesi ve rollback notu

## Kabul kriterleri
- [x] Uygulama HTTPS üzerinden açılır.
- [x] Gizli anahtarlar yalnızca server env içinde bulunur.
- [x] Kullanıcıya özel veri public cache'e düşmez.
- [x] Mobil tarayıcıda temel akışlar ve fotoğraf seçimi test edilir. (Kullanıcı bildirimi, 29.12.2026)
- [x] Yayın öncesi gizlilik ve veri işleme metinleri gözden geçirilmiştir. (Denetim, metni kodla karşılaştırdı; uzman görüşü değildir, o ertelendi: K-38)

## 4 Temel İlke Kontrolü (bu faza özel)
Genel kurallar: `docs/DORT_TEMEL_ILKE.md` ve `.claude/rules/`. Çatışmada öncelik: Güvenlik → Performans → UX → Tasarım.

### (i) Güvenlik
- [x] **Ana odak.** Üretim ve geliştirme env'leri ayrı; sırlar yalnızca server env'de.
- [ ] HTTPS, HSTS ve CSP üretimde doğrulansın; Supabase redirect URL'leri yalnızca gerçek alan adları.
- [x] Service worker kullanıcıya özel yanıtları ve rapor/fotoğrafları cache'lemesin.
- [ ] KVKK metinleri ve veri silme süreci yayın öncesi gözden geçirilsin.

### (ii) Performans ve Hız
- [x] Statik varlıklar uzun süreli cache; kullanıcı verisi cache dışı.
- [ ] Üretim ortamında Lighthouse ölçümü tekrar alınsın. (Yapılmadı; yerine herkese açık sayfalarda canlı LCP ölçüldü)

### (iii) Kullanıcı Deneyimi (UX)
- [ ] PWA kurulum deneyimi sade (telefonda denenecek). Çevrimdışı mesaj ertelendi (K-38).
- [x] Üretimde temel akış smoke testi (mobil + masaüstü). (Elle; masaüstünde analiz, telefonda silme ve çıkış)

### (iv) Front-End Tasarım Kalitesi
- [x] PWA ikonları ve manifest renkleri tasarım tokenlarıyla uyumlu; özgün logo.
- [x] Açılış (splash) ve tema rengi tutarlı.

**Gizlilik:** Gerçek kullanıcı verisi, parola, API anahtarı veya gizli token'ı kodda, logda veya örnek dosyada tutma.

## Kapsam dışı / faza özel uyarı
Kullanıcı adına ücretli servis satın alma veya domain kaydı yapma. Önce staging ortamı ve smoke test; üretime geçişi açıkça belgeleyerek gerçekleştir.

## Claude Code'a verilecek prompt

```text
Yalnızca FAZ-11-yayinlama-ve-pwa dosyasında tanımlanan FAZ-11 kapsamını uygula.

Önce aktif faz dosyasını ve `ROADMAP.md` içindeki bağımlılıklarını oku. `PROJE_BILGISI.md` ve `TEKNOLOJI_KARARLARI.md` dosyalarına yalnızca bu faz için gereken kararları doğrulamak üzere başvur. `.claude/rules/` kuralları otomatik uygulanır; tüm roadmap dosyalarını veya önceki sohbetleri tekrar bağlama yükleme.

Mevcut dosyaları, git durumunu ve kullanıcı değişikliklerini incele. Ön koşul eksikse durup nedeni açıkla. Sadece aktif fazın görevlerini yap; kapsamı genişletme ve sonraki fazın koduna geçme. Belirsiz kararı varsayım olarak işaretle.

Uygun testleri çalıştır; çalıştırılmayan testi başarılı gösterme. Mevcutsa `lint`, `typecheck`, test ve `build` komutlarını kullan; eksik script uydurma.

Faz dosyasındaki “4 Temel İlke Kontrolü” maddelerini (Güvenlik, Performans, UX, Front-End Tasarım) görevin parçası say.

Sonuçta değişen dosyaları, çalıştırılan komutların gerçek çıktılarını, kabul kriterlerine ait kanıtları, her ilke için “karşılandı / kısmen / uygulanmadı + kanıt” içeren 4 ilke raporunu ve açık riskleri raporla. Kanıtlanmayan checkbox'ı işaretleme ve fazı kendiliğinden kapatma.
```

## Faz sonu notu

- Tamamlanma tarihi: 29.12.2026
- Yapılanlar: manifest, ikonlar, tema rengi; `/gizlilik` sayfası; AI ayarına bağlı ana sayfa uyarısı; `docs/YAYINLAMA.md`; `npm run test:canli`; FAZ-10'un iki P2 bulgusu. Kararlar: K-55 – K-61. Yeni paket ve migration yok.
- Test sonucu (28.12.2026, yerel): `lint`, `format:check`, `typecheck`, `build` geçti; Vitest 246/246 (denetim düzeltmesinden sonra); veritabanı 153/153; Playwright 179 geçti, 3 atlandı; `test:canli` yerel üretim derlemesine karşı 8/8 (sahte AI). axe-core: `/` ve `/gizlilik`, 320/360/1280 px, iki tema, 12 taramada 0 ihlal. `npm audit` 0 bulgu; sır taraması (dosyalar, git geçmişi, `.next/static`) 0 bulgu.
- Yayında görülen (yalnızca okuma): `/giris` HTTPS ile 200, CSP, HSTS ve `no-store` var; deneme yayınında manifest açılıyor; son 7 günde çalışma hatası kaydı yok.
- Supabase Site URL ve Email ayarlarının kaydedildiğini kullanıcı 29.12.2026'da bildirdi; buradan doğrulanamaz. E-posta şablonları ve SMTP ertelendi (K-38): şifre sıfırlama ve yeni kayıt e-postası canlıda denenmedi.
- **Denenmedi (K-60, K-61):** ana ekrana ekleme, canlıda Lighthouse ve oturumlu sayfaların LCP'si. Telefonda fotoğrafın kamerayla mı galeriden mi eklendiği bilinmiyor.
- Kullanıcı 28.12.2026'da bölge değişikliğini ve `start_analysis_rejects_deleting` migration'ını onayladı. Bölge `vercel.json` içinde (K-59), birleştirilince geçerli olur. Migration buluta uygulandı (sürüm `20261228232925`).
- Canlı deneme, oturumsuz kısım (29.12.2026, `08db3ba`, anahtarlar girildikten sonra yeniden yayın): `test:canli` 6/6 geçti (HTTPS yönlendirmesi, başlıklar, manifest, kişisel sayfa ve API kapalı, hız). LCP, 3'er ölçüm, ms: 360 px `/` 996 · 492 · 232, `/giris` 276 · 316 · 224; 1280 px `/` 660 · 508 · 244, `/giris` 364 · 252 · 220 (sınır 2.500; ağ ve işlemci yavaşlatılmadı, Lighthouse değildir). Olmayan hesapla giriş "E-posta veya şifre hatalı" verdi; Supabase anahtarları çalışıyor. Son 15 dakikada uyarı veya hata logu yok. Oturumlu sayfaların LCP'si ölçülmedi.
- Çözüldü (29.12.2026): Canlıda ilk iki analiz, dört denemede de Google'dan `400 INVALID_ARGUMENT` aldı. Aynı kod bu oturumdan kullanıcının anahtarıyla 1, 3 ve 6 fotoğrafta çalıştı. Vercel'deki `AI_API_KEY` yeniden girilip aynı kod (`eb0d851`) aynı bölgede (`dub1`) yeniden yayınlanınca analiz tamamlandı: 6 fotoğraf, 7.184 / 260 token, başarılı deneme yaklaşık 5,3 sn. Değişen tek şey anahtardı; neden, ilk girilen değerin yanlış olmasıydı. Bölge sorun değildi. Log artık Google'ın sabit hata kodunu da yazar (PR 14).
- Canlı oturumlu akış (29.12.2026, kullanıcı, bilgisayar tarayıcısı): giriş, motosiklet, 6 fotoğraf, analiz ve rapor çalıştı (kullanıcının ekran görüntüsü ve veritabanı kaydı). Telefonda (29.12.2026, kullanıcı): giriş, rapor, fotoğraf ekleme, taslak silme ve çıkış adımlarını denedi ve "çalıştı" dedi. Veritabanında önceki başarısız analiz artık yok, tamamlanan rapor duruyor. Kameranın mı galerinin mi kullanıldığı bildirilmedi; ana ekrana ekleme denenmedi (K-60).
- Kabul edilen küçük risk (denetim P2): Google hata yanıtının gövdesini yarıda bırakırsa hata, en geç zaman aşımında (60 sn) yazılır.
- Olay (29.12.2026): Gemini anahtarı yanlışlıkla gizli olmayan `AI_PROVIDER` alanına girildi ve oturum kaydına düştü. Alan düzeltildi; kullanıcı 29.12.2026'da eski anahtarı sildiğini bildirdi (buradan doğrulanamaz). Anahtar depoya yazılmadı.
- Claude denetimi: İlk denetim (`72687af`) `BLOKE`: canlı testte giriş başarısız olunca şifre `test-results/` içine yazılıyordu (P1). Düzeltildi; doğru şifre, yanlış şifre ve profil sayfasında yapay hata ile denendi, çıktı ve dosyalarda e-posta ile şifre 0 kez bulundu. P2 bulgularının tamamı da giderildi. İkinci denetim (`1413ab0`): birleştirme için `GEÇİŞE HAZIR`, faz kapanışı için `BLOKE` (yalnızca kullanıcı adımları). Ek denetim (`134cc23`: bölge ve migration): birleştirme için `GEÇİŞE HAZIR`. PR 13, 28.12.2026'da birleşti: https://github.com/atesardavas/MotoLens/pull/13. PR 14 (`b151243`, hata nedeni logu): `GEÇİŞE HAZIR`, birleşti. Kapanış denetimi (`3ea2ab3`): birleştirme için `GEÇİŞE HAZIR`, faz için `BLOKE`; eksik olan canlıda silme, çıkış ve mobil genişlikte oturumlu akış. İkinci kapanış denetimi (`961ad97`): birleştirme ve faz kapanışı için `GEÇİŞE HAZIR`. PR 15: https://github.com/atesardavas/MotoLens/pull/15
- 4 ilke raporu:
  - Güvenlik: karşılandı. İki gizli anahtar yalnızca Production'da ve "Sensitive" türde (Vercel listesinden okundu), service worker yok, proxy kapsamı testli (`proxy.test.ts`).
  - Performans: kısmen. JS bütçesi 16 sayfada denetleniyor ve geçiyor (`/sifre-yenile` ölçülmüyor); `/profil` yavaş veritabanında da hedefte. Canlı LCP herkese açık sayfalarda hedefte; oturumlu sayfalarda ölçülmedi.
  - UX: kısmen. Telefonda akış denendi; ana ekrana ekleme denenmedi; çevrimdışı ekran ertelendi.
  - Tasarım: karşılandı. İkon ve manifest renkleri tokenlarla aynı (`manifest.test.ts`).
- İlke çatışması ve seçilen çözüm: Çevrimdışı ekran (UX) yerine özel verinin cihazda kalmaması (Güvenlik) seçildi; service worker eklenmedi.
- Kullanıcı geri bildirimi (29.12.2026): telefonda karanlık mod ve arayüz "biraz eksik gibi". Hangi ekran olduğu belli değil; hata değil tasarım isteği olarak sonraki işe not edildi.
- Açık riskler: Özel SMTP yok, yeni kişi yayında kaydını tamamlayamaz. Ücretsiz Supabase projesi 7 günlük düşük kullanımda durabilir. KVKK uzman görüşü yok; gerçek kullanıcı kabul edilmez.
