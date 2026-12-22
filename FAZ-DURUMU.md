# Faz Durumu

Yeni oturuma eski sohbeti taşımak yerine bu kısa özet kullanılır. Her uygulama ve denetim oturumunun sonunda güncellenir.

**Son güncelleme:** 22.12.2026  
**Aktif faz:** FAZ-06 — ilk denetim `BLOKE`, düzeltildi; ikinci denetim bekliyor  
**Teslim tarihi:** 5 Ocak 2027  
**Dal:** `faz-06`

## Durum tablosu

| Faz | Durum | Uygulama | Denetim | Not |
|---:|---|---|---|---|
| 00 | Tamamlandı | 21.12.2026 (denetim düzeltmesi dahil) | `GEÇİŞE HAZIR` (ikinci denetim, `b342285`) | Yalnızca belgeler. PR 2: https://github.com/atesardavas/MotoLens/pull/2 |
| 01 | Tamamlandı | 21.12.2026 | `GEÇİŞE HAZIR` (`6e03966`) | Kurulum, testler, CI ve deneme yayını: https://motolens-gilt.vercel.app · PR 3: https://github.com/atesardavas/MotoLens/pull/3 |
| 02 | Tamamlandı | 21.12.2026 | `GEÇİŞE HAZIR` (`719b345`) | Tasarım sistemi, 8 ekranın iskeleti ve 5 durumu; veri mock · PR 4: https://github.com/atesardavas/MotoLens/pull/4 |
| 03 | Tamamlandı | 22.12.2026 | `GEÇİŞE HAZIR` (`28e31a1`) | Tablolar, RLS, private bucket, istek sınırı sayacı, erişim testleri · PR 5: https://github.com/atesardavas/MotoLens/pull/5 |
| 04 | Tamamlandı | 22.12.2026 (denetim düzeltmesi dahil) | `GEÇİŞE HAZIR` (ikinci denetim, `975070c`) | Kayıt, giriş, şifre sıfırlama, profil, oturum koruması · PR 6: https://github.com/atesardavas/MotoLens/pull/6 |
| 05 | Tamamlandı | 22.12.2026 (denetim düzeltmesi dahil) | `GEÇİŞE HAZIR` (ikinci denetim, `6038ec5`) | Motosiklet kaydı: ekle, listele, gör, düzenle, sil · PR 7: https://github.com/atesardavas/MotoLens/pull/7 |
| 06 | Denetimde | 22.12.2026 (denetim düzeltmesi dahil) | `BLOKE` (ilk denetim, `65f0443`); ikinci denetim bekliyor | Fotoğraf yükleme, silme ve taslak akışı |
| 07–12 | Bekliyor | – | – | Her faz, önceki fazın denetimi `GEÇİŞE HAZIR` demeden başlamaz |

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
- İki yeni migration buluttaki Supabase'e henüz uygulanmadı; ikinci denetimin onayından sonra uygulanır. Gerçek telefonda kamera denenmedi.
- Analiz başlatma FAZ-07'dedir; panel, geçmiş ve rapor hâlâ örnek veridir.

Ayrıntı: `roadmap/FAZ-06-fotograf-yukleme-ve-depolama.md`; kararlar K-27 – K-31

## Yanıt bekleyenler

**ERTELENDİ, UNUTMA (kullanıcı kararı, 22.12.2026):** Supabase panel ayarları, e-posta şablonları ve Vercel değişkenleri. En geç FAZ-11 başında kullanıcıya hatırlatılır; görev listesi `roadmap/FAZ-11-yayinlama-ve-pwa.md` içindedir. O zamana kadar yayında giriş ve kayıt çalışmaz; yerelde çalışır.

Açık kararlar: `docs/ACIK_KARARLAR.md`

## Teslim belgeleri

- README künyesi (kapak bilgileri) — A aşaması: **eksik**, bilinçli olarak ertelendi
- `PROJE_MAKALESI.md` — B aşaması: main'e eklendi (PR 1: https://github.com/atesardavas/motolens/pull/1)

## Açık riskler

- JS bütçesinde en dar sayfada (fotoğraf ekleme) 5,8 KB pay var (K-20).
- `/analizler/yeni` sayfasının LCP değeri ölçümlerin yaklaşık üçte birinde 2,5 sn'yi aşıyor; FAZ-10'da çözülecek.
- Yayında giriş ve kayıt, panel ayarları girilene kadar çalışmaz.
- Teslime 14 gün var (22.12.2026'dan 5 Ocak 2027'ye) ve 6 faz (06–11) sırada. FAZ-12'nin teslime girip girmeyeceği açık (A-27).
- ESLint 9'un resmi desteği bitti (A-21).
- Supabase'in hazır e-posta servisi gerçek kullanıcıya ulaşmaz; özel e-posta servisi FAZ-11'de kurulur (K-15).
- Supabase İrlanda'da, Vercel fonksiyonları ABD'de çalışıyor; bölgeler yakınlaştırılmalı (A-20).
- Supabase ve Vercel bilgileri resmi sitelerin arama sonuçlarından alındı; sayfalar ilgili fazda açılıp yeniden kontrol edilmeli.
- Supabase'i kendi bilgisayarında çalıştırmak Docker ister. Kurulu değilse testler GitHub Actions'ta çalışır.
