# Faz Durumu

Yeni oturuma eski sohbeti taşımak yerine bu kısa özet kullanılır. Her uygulama ve denetim oturumunun sonunda güncellenir.

**Son güncelleme:** 29.12.2026  
**Aktif faz:** Yok. Planlanan bütün fazlar tamamlandı  
**Teslim tarihi:** 5 Ocak 2027  
**Dal:** `faz-15`

**Kapsam:** Ödev teslimi (K-38). Kalan takvim ve ertelenen işler: `docs/ODEV_PLANI.md`

## Durum tablosu

| Faz | Durum | Uygulama | Denetim | Not |
|---:|---|---|---|---|
| 00 | Tamamlandı | 21.12.2026 (denetim düzeltmesi dahil) | `GEÇİŞE HAZIR` (ikinci denetim, `b342285`) | Yalnızca belgeler. PR 2: https://github.com/atesardavas/MotoLens/pull/2 |
| 01 | Tamamlandı | 21.12.2026 | `GEÇİŞE HAZIR` (`6e03966`) | Kurulum, testler, CI ve deneme yayını: https://motolens-gilt.vercel.app · PR 3: https://github.com/atesardavas/MotoLens/pull/3 |
| 02 | Tamamlandı | 21.12.2026 | `GEÇİŞE HAZIR` (`719b345`) | Tasarım sistemi, 8 ekranın iskeleti ve 5 durumu; veri mock · PR 4: https://github.com/atesardavas/MotoLens/pull/4 |
| 03 | Tamamlandı | 22.12.2026 | `GEÇİŞE HAZIR` (`28e31a1`) | Tablolar, RLS, private bucket, istek sınırı sayacı, erişim testleri · PR 5: https://github.com/atesardavas/MotoLens/pull/5 |
| 04 | Tamamlandı | 22.12.2026 (denetim düzeltmesi dahil) | `GEÇİŞE HAZIR` (ikinci denetim, `975070c`) | Kayıt, giriş, şifre sıfırlama, profil, oturum koruması · PR 6: https://github.com/atesardavas/MotoLens/pull/6 |
| 05 | Tamamlandı | 22.12.2026 (denetim düzeltmesi dahil) | `GEÇİŞE HAZIR` (ikinci denetim, `6038ec5`) | Motosiklet kaydı: ekle, listele, gör, düzenle, sil · PR 7: https://github.com/atesardavas/MotoLens/pull/7 |
| 06 | Tamamlandı | 23.12.2026 (denetim düzeltmesi dahil) | `GEÇİŞE HAZIR` (ikinci denetim, `dbf0213`) | Fotoğraf yükleme, silme ve taslak akışı · PR 8: https://github.com/atesardavas/MotoLens/pull/8 |
| 07 | Tamamlandı | 27.12.2026 | `GEÇİŞE HAZIR`, kabul edilen riskle (`940e980`) | Gemini ile analiz, bekleme ekranı, "Tekrar dene"; rapor ekranı FAZ-08'de · PR 9: https://github.com/atesardavas/MotoLens/pull/9 |
| 08 | Tamamlandı | 28.12.2026 (denetim düzeltmesi dahil) | `GEÇİŞE HAZIR` (ikinci denetim, `3d6c4db`) | Rapor ekranı gerçek sonuçla · PR 10: https://github.com/atesardavas/MotoLens/pull/10 |
| 09 | Tamamlandı | 28.12.2026 | `GEÇİŞE HAZIR` (`1f8f2fc`) | Geçmiş, analiz, motosiklet ve hesap silme · PR 11: https://github.com/atesardavas/MotoLens/pull/11 |
| 10 | Tamamlandı | 28.12.2026 | `GEÇİŞE HAZIR` (`822dedc`) | Test raporu, hız düzeltmesi, tam akış testi: `docs/TEST_RAPORU.md` · PR 12: https://github.com/atesardavas/MotoLens/pull/12 |
| 11 | Tamamlandı | 29.12.2026 | `GEÇİŞE HAZIR` (`961ad97`) | Manifest, ikonlar, gizlilik sayfası, canlı deneme testi: `docs/YAYINLAMA.md` · PR 15: https://github.com/atesardavas/MotoLens/pull/15 |
| 12 | Tamamlandı | 29.12.2026 | `GEÇİŞE HAZIR` (`d86bd7c`) | Yalnızca karşılaştırma; topluluk ve piyasa ertelendi (K-63) · PR 17: https://github.com/atesardavas/MotoLens/pull/17 |
| 13 | Tamamlandı | 29.12.2026 | `GEÇİŞE HAZIR` (`80ee4d7`) | "Far ışığı" tasarımı ve hareketler (K-62) · PR 16: https://github.com/atesardavas/MotoLens/pull/16 |
| 14 | Tamamlandı | 29.12.2026 | `GEÇİŞE HAZIR` (`17380f0`) | Yönetici paneli: sayılar, kullanıcı listesi, hesap kapatma ve açma (K-66) · PR 21: https://github.com/atesardavas/MotoLens/pull/21 |
| 15 | Tamamlandı | 29.12.2026 | `GEÇİŞE HAZIR` (`e6e3f2e`) | Tanıtım sayfaları, tema düğmesi, üç çizgi menü, zengin tasarım, kullanım kılavuzu (K-67, K-68) · PR 23: https://github.com/atesardavas/MotoLens/pull/23 |

Durumlar: `Bekliyor / Devam ediyor / Denetimde / Tamamlandı`

## FAZ-00'da ne kararlaştırıldı?

- Analiz kayıtları ve Storage kullanıcıya salt okunur; yazma yalnızca sunucuda.
- Fotoğraf tarayıcıda küçültülür, tek tek yüklenir; sunucu sınırı 4 MB.
- AI işi `after()` ile çalışır; takılan kayıt `failed` olur, "Tekrar dene" sunulur.
- Şifre sıfırlama FAZ-04'te, hesap silme FAZ-09'da. Hesap silerken şifre yeniden istenir.
- Vitest/Playwright, CI ve Vercel deneme yayını FAZ-01'de.
- Yalnızca kendi veya izinli fotoğraflar; gerçek kullanıcıdan önce KVKK uzman görüşü.

Ayrıntı: `docs/KARAR_KAYITLARI.md`

## FAZ-01'de ne yapıldı?

- Next.js 16.5 + TypeScript strict + Tailwind 4.3 + shadcn/ui başlangıç projesi (`src/`).
- Güvenlik başlıkları, Türkçe hata ve 404 sayfaları, `.env.example`.
- Vitest ve Playwright testleri, GitHub Actions kontrolleri.
- İlk JS ölçümü: 158,2 KB (sınır 170 KB).

Ayrıntı ve kanıtlar: `roadmap/FAZ-01-proje-kurulumu-ve-temel-altyapi.md`

## FAZ-02'de ne yapıldı?

- Tasarım tokenları, Barlow yazı ailesi, logo ve motosiklet çizimi.
- 8 temel bileşen ve ekran iskeletleri; üstteki "Prototip" şeridinden bütün durumlar gezilir.
- Karanlık tema cihazın ayarını izler (K-08).
- 41 ekran görüntüsü: `tests/visual/ekranlar/`. JS en çok 156,2 KB (sınır 170 KB).

Ayrıntı: `docs/UI_UX_NOTES.md` ve `roadmap/FAZ-02-ui-ux-ve-tasarim-sistemi.md`

## FAZ-03'te ne yapıldı?

- 4 tablo, erişim kuralları (RLS) ve private fotoğraf alanı migration dosyalarıyla kuruldu.
- Kullanıcı analizlerini ve fotoğraflarını yalnızca okur; başkasının verisine erişemez (50 test, gerçek yerel Supabase).
- Aynı migration'lar buluttaki Supabase projesine uygulandı; şema yereldekiyle aynı.
- A-08 – A-12 onaylandı ve K-09 – K-13 oldu.

Ayrıntı: `docs/VERITABANI.md` ve `roadmap/FAZ-03-veritabani-ve-guvenlik-temeli.md`

## FAZ-04'te ne yapıldı?

- Kayıt, e-posta doğrulama, giriş, çıkış, şifre sıfırlama ve profil gerçek hesapla çalışıyor (yerelde denendi).
- Kişisel sayfalar oturum istiyor. Panel ve analiz verileri hâlâ örnektir.
- Script'ler nonce ile korunuyor; 15 dakikada 5 deneme sınırı var.

Ayrıntı: `docs/KIMLIK_DOGRULAMA.md` ve `roadmap/FAZ-04-kimlik-dogrulama-ve-profil.md`

## FAZ-05'te ne yapıldı?

- Motosiklet ve scooter kaydı gerçek veriyle çalışıyor; herkes yalnızca kendi kaydını görür (yerelde denendi).
- Analizi olan motosiklet silinmez ve nedeni yazılır (K-13).
- Panel ve analiz geçmişi hâlâ örnek veridir. Yeni analizde motosiklet seçimi gerçektir.

Ayrıntı: `roadmap/FAZ-05-motosiklet-kayit-yonetimi.md`; kararlar K-23 – K-26

## FAZ-06'da ne yapıldı?

- Motosiklet seçilince taslak açılıyor; en fazla 6 fotoğraf ekleniyor, siliniyor ve taslak kaldığı yerden sürüyor (yerelde denendi).
- Fotoğraf küçültülüyor, sunucuda yeniden kodlanıyor; konum bilgisi siliniyor. Dosyalar herkese kapalı, bağlantılar en fazla 10 dakika geçerli.
- Denetim düzeltmesi: geri tuşundan sonra liste güncel, bozuk dosya mesajı doğru, klavye focus'u kaybolmuyor, aynı anda gelen istekler tek fotoğraf ve tek taslak oluşturuyor. Son testler: Vitest 184/184, veritabanı 99/99, Playwright 129/129.
- İki yeni migration buluttaki Supabase'e uygulandı (23.12.2026). Gerçek telefonda kamera denenmedi; FAZ-11'e taşındı.
- Analiz başlatma FAZ-07'dedir; panel, geçmiş ve rapor hâlâ örnek veridir.

Ayrıntı: `roadmap/FAZ-06-fotograf-yukleme-ve-depolama.md`; kararlar K-27 – K-31

## FAZ-07'de ne yapıldı?

- "Analizi başlat", bekleme ekranı ve "Tekrar dene" yerelde çalışıyor. Gerçek Gemini ile üç analiz tarayıcıdan tamamlandı (`docs/AI_DENEME_SONUCU.md`); otomatik testler sahte (mock) sağlayıcı kullanır. Yayında anahtar girilene kadar düğme kapalıdır.
- AI çıktısı doğrulanmadan rapor olmuyor. Çift başlatma, günlük sınır, zaman aşımı, takılan iş ve silme ile başlatma çakışması testli.
- Yeni migration buluttaki Supabase'e uygulandı (27.12.2026).

Ayrıntı: `roadmap/FAZ-07-yapay-zeka-analiz-servisi.md`, `docs/AI_SAGLAYICI_KARSILASTIRMA.md`; kararlar K-32 – K-37

## FAZ-08'de ne yapıldı?

- Tamamlanan analiz gerçek rapor olarak açılıyor. Bulgudan fotoğrafa, fotoğraftan bulguya geçiliyor; fotoğraf istenince büyüyor.
- Önem ve güven ayrı gösteriliyor. "Yetersiz kanıt" güvenli sonuç gibi durmuyor; bozuk kayıt gösterilmiyor.
- Son testler: Vitest 246/246, veritabanı 130/130, Playwright 160 geçti, 3 atlandı. Migration yok.
- Denetim düzeltmesi: çok bulgulu raporda bulgudan gidilen fotoğraf geniş ekranda da tam görünüyor.
- Panel ve geçmiş hâlâ örnek veridir (FAZ-09).

Ayrıntı: `roadmap/FAZ-08-analiz-raporu-ve-risk-gosterimi.md`; kararlar K-40 – K-45

## FAZ-09'da ne yapıldı?

- Panel ve geçmiş gerçek analizleri gösteriyor; örnek veri yalnızca ana sayfadaki örnek bulguda kaldı.
- Analiz, analizleriyle birlikte motosiklet ve hesap kalıcı olarak silinebiliyor. Önce fotoğraflar, sonra kayıtlar silinir; yarım kalan silme yeniden denenir. Hesap silme şifre ister.
- Son testler: Vitest 240/240, veritabanı 152/152, Playwright 168 geçti, 3 atlandı. Migration yok; bulutta değişiklik gerekmez.

Ayrıntı: `roadmap/FAZ-09-analiz-gecmisi-ve-detay.md`; kararlar K-47 – K-51

## FAZ-10'da ne yapıldı?

- Bütün testler tek turda geçti: Vitest 240/240, veritabanı 153/153, Playwright 175 geçti, 3 atlandı. Kayıttan hesap silmeye bütün akış yalnızca klavyeyle de çalışıyor.
- Sayfaların bazen 3 sn'de açılmasının nedeni bulundu ve giderildi; 40 ölçümün 40'ı hedefin altında.
- Silinmeye başlayan analizi veritabanı da yeniden başlatmıyor. Migration FAZ-11'de buluta uygulandı.
- Ekran okuyucuyla elle deneme ve CI'da görüntü karşılaştırma ertelendi (K-38).

Ayrıntı: `docs/TEST_RAPORU.md`; kararlar K-52 – K-54

## FAZ-11'de ne yapıldı?

- Uygulama telefonun ana ekranına ad ve ikonla eklenebiliyor; çevrimdışı çalışma yok (K-38).
- `/gizlilik` sayfası, yayın talimatı, geri alma notu ve yayındaki siteyi deneyen `npm run test:canli` eklendi.
- Canlıda giriş, gerçek analiz, analiz silme ve çıkış denendi.

Ayrıntı: `docs/YAYINLAMA.md`, `roadmap/FAZ-11-yayinlama-ve-pwa.md`; kararlar K-55 – K-61

## FAZ-14'te ne yapıldı?

- Yönetici `/yonetim` altında sayıları ve kullanıcı listesini görüyor, hesap kapatıp açıyor. Fotoğraf, rapor ve not görmüyor; silemiyor. Diğer herkes 404 görüyor.
- Yetki SQL ile veriliyor (`docs/VERITABANI.md`, Bölüm 5). Bulutta kullanıcının isteğiyle ayrı bir yönetici hesabı oluşturuldu (29.12.2026).

Ayrıntı: `roadmap/FAZ-14-yonetici-paneli.md`; karar K-66

## FAZ-13'te ne yapıldı?

- Kullanıcının seçtiği "Far ışığı" tasarımı bütün ekranlara uygulandı: yeni yazı tipi, koyu sahne, öne çıkan rapor, yeniden çizilen motosiklet.
- Motosiklet ekrana gelip durur, farı yanar; sayfalar, listeler ve menü de hareketlidir. Hepsi CSS'tir ve "hareketi azalt" seçiliyken oynamaz.

Ayrıntı: `docs/UI_UX_NOTES.md`, `roadmap/FAZ-13-tasarim-ve-hareket.md`; kararlar K-62, K-63

## FAZ-12'de ne yapıldı?

- Raporu hazır iki motosiklet yan yana karşılaştırılıyor (Analizler → "Karşılaştır"). Puan veya kazanan yok; eksik bilgi "Bilinmiyor" yazar.
- Son testler: Vitest 259/259, veritabanı 158/158, Playwright 197 geçti, 3 atlandı. Migration yok.

Ayrıntı: `roadmap/FAZ-12-karsilastirma-topluluk-ve-piyasa.md`; karar K-64

## Son kontrol (29.12.2026, hocanın isteği)

- Senaryo, arayüz ve güvenlik yeniden kontrol edildi; kritik sorun yok. İki orta seviye sorun giderildi: kolay şifreler reddediliyor (K-65), buluttaki gereksiz fonksiyon izni kaldırıldı.
- Yönetici paneli o sırada yoktu; FAZ-14 ile eklendi.

Ayrıntı: `docs/SON_KONTROL_RAPORU.md`

## Yanıt bekleyenler

Supabase panel ayarları tamam, e-posta şablonları hariç (kullanıcı bildirdi). Telefonda akış denendi; ana ekrana ekleme denenmedi (K-60). Yayında giriş ve gerçek analiz çalışıyor (29.12.2026).

Açık kararlar: `docs/ACIK_KARARLAR.md`

## Teslim belgeleri

- README künyesi (kapak bilgileri) — A aşaması: yazıldı. Ad soyad, öğrenci numarası / program ve ders, kullanıcının elle doldurup teslim edeceği basılı kapaktadır (29.12.2026)
- `PROJE_MAKALESI.md` — B aşaması: main'e eklendi (PR 1: https://github.com/atesardavas/motolens/pull/1)

## Açık riskler

- **Kabul edildi (FAZ-07):** Google ücretsiz katmanının saklama süresi ve koşulları doğrulanmadı. Uygulamayı yalnızca kullanıcı, kendi fotoğraflarıyla kullanacak; başkalarına açılmadan önce tamamlanmalı (K-05).
- JS bütçesinde en dar sayfada (analiz) 2,2 KB pay var (K-20).
- Teslim 5 Ocak 2027. Geliştirme bitti; basılı kapak kullanıcıda.
- ESLint 9'un resmi desteği bitti (A-21).
- Supabase'in hazır e-posta servisi gerçek kullanıcıya ulaşmaz; özel e-posta servisi ödevden sonraya ertelendi (K-15, K-38).
- Supabase ve Vercel bilgileri resmi sitelerin arama sonuçlarından alındı; sayfalar ilgili fazda açılıp yeniden kontrol edilmeli.
- Supabase'i kendi bilgisayarında çalıştırmak Docker ister. Kurulu değilse testler GitHub Actions'ta çalışır.
