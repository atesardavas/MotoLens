# FAZ-04 — Kimlik doğrulama ve profil

**Durum:** Tamamlandı  
**Ön koşul:** FAZ-02, FAZ-03  
**Kapsam:** Yalnızca bu faz. Sonraki faza ait geliştirmeyi başlatma.

## Amaç
Bu fazın amacı: kimlik doğrulama ve profil adımını kontrollü ve test edilebilir şekilde tamamlamak.

## Yapılacaklar
- [x] Supabase Auth e-posta kayıt/giriş/çıkış akışını kur. → Kanıt: `auth-service.ts`; `hesap.spec.ts` "kayıt, e-posta doğrulama, çıkış ve yeniden giriş"
- [x] Şifre sıfırlama akışını kur: istek, e-posta bağlantısı, yeni şifre (K-04). → Kanıt: `hesap.spec.ts` "şifre sıfırlama"
- [x] Oturumun sunucu tarafında doğru okunmasını sağla. → Kanıt: `session.ts`; `tests/db/auth.test.ts` "oturum"
- [x] Korunan route ve yetkisiz kullanıcı yönlendirmesini ekle. → Kanıt: `src/proxy.ts` ve `requireUser()`; `auth-routes.test.ts` her kişisel sayfayı denetler
- [x] Profil görüntüleme ve güvenli güncelleme formu ekle. → Kanıt: `profil/page.tsx`, `profile-service.ts`; `hesap.spec.ts` "profil"
- [x] Formlarda Zod doğrulaması ve anlaşılır hata mesajları kullan. → Kanıt: `schemas.ts`; `auth-schemas.test.ts`
- [x] Oturum yenileme, süresi dolmuş oturum ve çıkış senaryolarını test et. → Kanıt: `hesap.spec.ts`: yenileme, kapatılmış oturum, çıkış

## Üretilecek çıktılar
- Auth sayfaları ve server auth yardımcıları
- Profil ekranı ve doğrulama şemaları
- Auth akışı testleri

## Kabul kriterleri
- [x] Kullanıcı hesap oluşturabilir, giriş ve çıkış yapabilir. → Kanıt: `hesap.spec.ts`, gerçek yerel Supabase ve test posta kutusu
- [x] Şifresini unutan kullanıcı bağlantıyla yeni şifre belirleyip giriş yapabilir; kullanılmış veya süresi dolmuş bağlantı reddedilir. → Kanıt: `hesap.spec.ts`: kullanılmış ve geçersiz bağlantı reddedildi; `auth.test.ts`: 61 dakikalık bağlantı reddedildi, tazesi çalıştı
- [x] Giriş yapmamış kişi korunan sayfaya erişemez. → Kanıt: `hesap.spec.ts`: 5 kişisel adresin hepsi 307 ile girişe gitti
- [x] Bir kullanıcı başka profilin verisini okuyamaz/değiştiremez. → Kanıt: `tests/db/auth.test.ts` "profil", `access.test.ts`, `hesap.spec.ts`
- [x] Hatalı giriş ve ağ hataları kullanıcıya anlaşılır gösterilir. → Kanıt: `hesap.spec.ts`: hatalı giriş, bağlantı kesilmesi; `auth.test.ts`: Supabase kapalı

## 4 Temel İlke Kontrolü (bu faza özel)
Genel kurallar: `docs/DORT_TEMEL_ILKE.md` ve `.claude/rules/`. Çatışmada öncelik: Güvenlik → Performans → UX → Tasarım.

### (i) Güvenlik
- [x] **Ana odak.** Oturum sunucuda Supabase SSR yardımcılarıyla okunsun; çerezler HttpOnly/Secure (`@supabase/ssr` varsayılanı `httpOnly: false`; `cookieOptions` ile ayarla ve test et). → Kanıt: `hesap.spec.ts` T-13: HttpOnly, Secure, SameSite=Lax
- [x] Korunan route'lar hem middleware/proxy hem server tarafında kontrol edilsin. → Kanıt: `proxy.test.ts`, `auth-routes.test.ts`
- [x] Giriş, kayıt ve şifre sıfırlama mesajları e-postanın varlığını ele vermesin; `?next=` yönlendirmesi yalnızca uygulama içi yollar. → Kanıt: `hesap.spec.ts` T-11 ve T-12; 18 kötü adres `auth-routes.test.ts`
- [x] Giriş/kayıt/şifre sıfırlama için rate limit; parola kurallarını Supabase Auth ayarlarından yönet. → Kanıt: `rate-limit.ts` (K-17), `config.jsonc` (K-21). Buluttaki ayar kullanıcının panelden girmesini bekliyor
- [x] Negatif testler: oturumsuz erişim, başka profili güncelleme, açık yönlendirme denemesi. → Kanıt: `hesap.spec.ts`, `auth.test.ts`

### (ii) Performans ve Hız
- [x] Auth kontrolü her istekte gereksiz ağ çağrısı yapmasın; oturum okuma tek yerde olsun. → Kanıt: `auth.test.ts`: ikinci okumada 0 ağ çağrısı (yerel)
- [x] Auth sayfaları hafif kalsın (gereksiz client JS yok). → Kanıt: 153,1 KB; ek istemci paketi yok

### (iii) Kullanıcı Deneyimi (UX)
- [x] **Ana odak.** Kayıt/giriş formlarında görünür etiket, alan bazlı hata, parola göster/gizle, gönderim sırasında loading. → Kanıt: `hesap.spec.ts`, `ekranlar.spec.ts`
- [x] Süresi dolan oturumda kullanıcı açıklamayla giriş sayfasına yönlensin ve sonra kaldığı yere dönsün. → Kanıt: `hesap.spec.ts` "kapatılmış oturum"
- [x] E-posta doğrulama adımı açıkça anlatılsın. → Kanıt: `/kayit?durum=gonderildi`, `/dogrulama-gonder`

### (iv) Front-End Tasarım Kalitesi
- [x] Auth sayfaları tek birincil eylemli, ortalanmış ve tutarlı kart düzeninde olsun; token dışı değer yok. → Kanıt: `auth-layout.tsx`; keyfi değer taraması 0 satır
- [x] Ekran görüntüleri (360/768/1280) güncellensin. → Kanıt: `tests/visual/ekranlar/`, 47 görüntü

**Gizlilik:** Gerçek kullanıcı verisi, parola, API anahtarı veya gizli token'ı kodda, logda veya örnek dosyada tutma.

## Kapsam dışı / faza özel uyarı
Auth kontrolünü yalnızca React arayüzüne bırakma. Korunan her sunucu işlemi session ve sahiplik doğrulaması yapmalıdır.

## Claude Code'a verilecek prompt

```text
Yalnızca FAZ-04-kimlik-dogrulama-ve-profil dosyasında tanımlanan FAZ-04 kapsamını uygula.

Önce aktif faz dosyasını ve `ROADMAP.md` içindeki bağımlılıklarını oku. `PROJE_BILGISI.md` ve `TEKNOLOJI_KARARLARI.md` dosyalarına yalnızca bu faz için gereken kararları doğrulamak üzere başvur. `.claude/rules/` kuralları otomatik uygulanır; tüm roadmap dosyalarını veya önceki sohbetleri tekrar bağlama yükleme.

Mevcut dosyaları, git durumunu ve kullanıcı değişikliklerini incele. Ön koşul eksikse durup nedeni açıkla. Sadece aktif fazın görevlerini yap; kapsamı genişletme ve sonraki fazın koduna geçme. Belirsiz kararı varsayım olarak işaretle.

Uygun testleri çalıştır; çalıştırılmayan testi başarılı gösterme. Mevcutsa `lint`, `typecheck`, test ve `build` komutlarını kullan; eksik script uydurma.

Faz dosyasındaki “4 Temel İlke Kontrolü” maddelerini (Güvenlik, Performans, UX, Front-End Tasarım) görevin parçası say.

Sonuçta değişen dosyaları, çalıştırılan komutların gerçek çıktılarını, kabul kriterlerine ait kanıtları, her ilke için “karşılandı / kısmen / uygulanmadı + kanıt” içeren 4 ilke raporunu ve açık riskleri raporla. Kanıtlanmayan checkbox'ı işaretleme ve fazı kendiliğinden kapatma.
```

## Faz sonu notu

- Tamamlanma tarihi: 22.12.2026
- PR: https://github.com/atesardavas/MotoLens/pull/6
- Dal: `faz-04`
- Test sonucu: `lint`, `format:check`, `typecheck`, `build` geçti; Vitest 130/130, veritabanı ve oturum testleri 69/69, Playwright 76/76; `npm audit` 0 bulgu; tarayıcı dosyalarında sır taraması 0 dosya.
- Claude denetimi: `BLOKE` (ayrı oturum, `570931c`): hesap tespiti, giriş süresi, hesap kilitleme ve eksik ayarda 500. Her bulgu için önce kalan test yazıldı, sonra ayrı commit'lerle düzeltildi (`87ba906` – `25ab279`). Yeniden denetim (ayrı oturum, `975070c`): `GEÇİŞE HAZIR`; tek P2 notu `docs/TEHDIT_MODELI.md`'ye yazıldı. Yayında deneme FAZ-11'de.
- 4 ilke raporu (Güvenlik / Performans / UX / Tasarım):
  - Güvenlik: kısmen — kod ve testler tamam. Buluttaki Supabase Auth ayarları girilmedi ve yayında denenmedi.
  - Performans: karşılandı — JS en çok 157,7 KB, Lighthouse 98–99 (yerel). Yayındaki süre ölçülmedi.
  - UX: karşılandı — alan hatası, bekleme, bağlantı kesilmesi, JavaScript'siz giriş ve klavye denendi. Ekran okuyucu ve gerçek telefon denenmedi.
  - Tasarım: karşılandı — tek kart düzeni, 360/768/1280 görüntüleri.
- İlke çatışması ve seçilen çözüm:
  - Nonce için statik sayfadan vazgeçildi (Güvenlik > Performans).
  - Kayıtlı adresle kayıt olana "hesabın zaten var" denmez; e-postanın neden gelmeyebileceği yazılır (Güvenlik > UX).
- Açık riskler:
  - En az 6 farklı ağdan saldıran kişi bir hesabın girişini 15 dakikaya kadar kapatabilir (`docs/TEHDIT_MODELI.md`).
  - Panel ayarları ve Vercel değişkenleri girilene kadar yayında giriş ve kayıt çalışmaz: `docs/KIMLIK_DOGRULAMA.md` Bölüm 3.
  - Yayında e-posta yalnızca Supabase proje ekibine gider (K-15, FAZ-11).
  - Uygulama Supabase'e tek sunucudan bağlanır; Supabase'in IP başına giriş sınırı (varsayılan 5 dakikada 30) bütün kullanıcılar arasında paylaşılabilir. FAZ-10'da yük altında bakılmalı.
  - Buluttaki projenin oturum imzasını açık anahtarla yaptığı doğrulanmadı. Yapmıyorsa her istekte bir ek ağ çağrısı olur (güvenlik etkilenmez).
  - Başka cihazdan kapatılan oturum en fazla 1 saat daha okunabilir.
  - Hesap silme FAZ-09'dadır; düğmesi kapalıdır.
