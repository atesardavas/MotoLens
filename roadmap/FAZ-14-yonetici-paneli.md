# FAZ-14 — Yönetici paneli

**Durum:** Tamamlandı  
**Ön koşul:** FAZ-12, FAZ-13 (tamamlandı)  
**Kapsam:** Yalnızca bu faz. Kararlar: K-66.

## Amaç
Hocanın istediği "admin tarafı": yetkili kişi uygulamanın genel durumunu ve kullanıcı listesini görür, bir hesabı kapatır ve yeniden açar.

## Yapılacaklar
- [x] Yönetici yetkisi: Supabase'teki `app_metadata.role = "admin"`. Her yönetici isteğinde Supabase'ten yeniden okunur (`requireAdmin`), oturum belgesindeki değere güvenilmez. → Kanıt: `src/lib/server/admin-service.ts`, `admin.test.ts`
- [x] `/yonetim`: kullanıcı, motosiklet ve analiz sayıları; analizlerin durumlara dağılımı. → Kanıt: `yonetim.spec.ts`
- [x] `/yonetim/kullanicilar`: 20'şer kayıtlık liste. E-posta, kayıt tarihi, son giriş, motosiklet ve analiz sayısı, hesabın durumu. → Kanıt: `admin.test.ts`, `yonetim.spec.ts`
- [x] "Hesabı kapat" (onay penceresiyle) ve "Hesabı aç". → Kanıt: `yonetim.spec.ts` (yalnızca klavyeyle)
- [x] Kapatılmış hesapla giriş: yanlış şifreyle aynı mesaj (T-11). → Kanıt: `admin.test.ts` (yanıt ve süre), `yonetim.spec.ts` (ekrandaki mesaj)
- [x] Giriş noktası: yalnızca yöneticinin Profil sayfasında "Yönetim paneli" bağlantısı. Alt menüye beşinci sekme eklenmez. → Kanıt: `yonetim.spec.ts`
- [x] `/gizlilik` metnine yöneticinin neyi gördüğü ve neyi görmediği yazılır. → Kanıt: `src/app/(herkese-acik)/gizlilik/page.tsx`. `/profil` açıklaması da düzeltildi
- [x] Hocaya gösterilecek yönetici hesabı bulutta oluşturuldu ve yetkisi verildi (kullanıcının isteğiyle, 29.12.2026). → Kanıt: canlı veritabanında rol, kimlik ve profil kaydı görüldü. Adresi ve şifresi depoya yazılmaz.

## Kabul kriterleri
- [x] Oturumsuz ziyaretçi ve normal kullanıcı `/yonetim` altında gerçek 404 alır ve panel verisi almaz (denetimde düzeltildi: koruma gizliliğe değil, sunucudaki yetki denetimine dayanır). → Kanıt: `yonetim.spec.ts`: durum kodu 404, sayfa adı yanıtta yok
- [x] Normal kullanıcı kendi yetkisini yükseltemez. → Kanıt: `admin.test.ts`: üç deneme, yetki değişmedi
- [x] Yönetici işlemi, düğme gizlenerek değil sunucuda yetki denetlenerek korunur; değiştirilen istek reddedilir. → Kanıt: `yonetim.spec.ts`: yakalanan istek oturumsuz, normal kullanıcı ve değiştirilmiş kimlikle gönderildi
- [x] Yönetici kendi hesabını ve başka bir yöneticinin hesabını kapatamaz. → Kanıt: `admin.test.ts`, `yonetim.spec.ts`
- [x] Yetkisi alınan yönetici sonraki istekte paneli açamaz. → Kanıt: `admin.test.ts`, `yonetim.spec.ts`: oturum açıkken
- [x] Kapatılan hesapla giriş yapılamaz; açılınca yapılır. Veri silinmez. → Kanıt: `admin.test.ts`: kayıtlar durdu; sıfırlama bağlantısı da reddedildi
- [x] Panelde fotoğraf, rapor, not, ilan bağlantısı ve motosiklet adı görünmez; sunucu bu alanları sorguya da koymaz. → Kanıt: `admin.test.ts` (sorgu metni), `yonetim.spec.ts` (sayfa içeriği)

## 4 Temel İlke Kontrolü (bu faza özel)

### (i) Güvenlik
- [x] **Ana odak.** Yukarıdaki yetki kriterlerinin her biri için negatif test; istek sınırı; e-posta loga yazılmaz. → Kanıt: `admin.test.ts`, `yonetim.spec.ts`; istek sınırı 15 dakikada 30 işlem (`rate-limit.ts`)
- [x] `docs/TEHDIT_MODELI.md` erişim tablosuna yönetici sütunu ve "yetki yükseltme" tehdidi eklenir. → Kanıt: T-18, T-19 ve Bölüm 3

### (ii) Performans ve Hız
- [x] Liste 20'şer kayıt; sorgu sayısı kullanıcı sayısıyla artmaz. Yeni sayfalar JS bütçe testinde (≤ 170 KB). → Kanıt: `admin.test.ts`: yetki hariç liste 2, özet 7 paralel istek; `js-butcesi.spec.ts`

### (iii) Kullanıcı Deneyimi (UX)
- [x] Beş durum, 360 px, klavye, onay penceresi. Kapatmanın ne yaptığı ve en geç ne zaman geçerli olduğu yazar. → Kanıt: `yonetim.spec.ts`, `yavas-veritabani.spec.ts` (CLS ≤ 0,1); hata ekranı geçici testle görüldü (sayı sorgusu 500 döndürüldü; iki sayfada mesaj ve "Tekrar dene")

### (iv) Front-End Tasarım Kalitesi
- [x] Var olan token ve bileşenler; yeni paket yok. → Kanıt: `tests/visual/ekranlar/yonetim-*`, `hesap-kapat-*`; `package.json` değişmedi

## Kapsam dışı
- Kullanıcıyı veya verisini silme, içerik görüntüleme, yetki verme ekranı, işlem geçmişi tablosu, grafikler.

## Teknik temel (29.12.2026'da yerelde denendi)
- Kullanıcı `app_metadata` alanını kendisi değiştiremiyor.
- `ban_duration` yeni girişi ve oturum yenilemeyi reddediyor (`user_banned`); `"none"` hesabı açıyor.
- Sayılar `profiles` üzerinden tek sorguda geliyor (`motorcycles(count)`, `analyses(count)`). **Migration gerekmiyor.**

## Açık riskler
- Kapatılan kullanıcının açık oturumu, belgesinin süresi dolana kadar (en çok 1 saat) çalışabilir. Silinen hesaptaki sınırla aynıdır.
- Yönetici hesabının şifresi ele geçirilirse bütün e-posta adresleri görülür. Şifre güçlü ve bu hesaba özel olmalıdır.
- Kapatılan kullanıcı giriş yapamadığı için verisini kendisi silemez; hesap açılmalı veya proje sahibi Supabase panelinden silmelidir.
- Kapatılan kullanıcı, süren oturumuyla hesabını silmek isterse "Sunucuya ulaşılamadı" mesajını görür; neden yanlış yazılır, hesap silinmez (denetim, P2).
- Yetki okunamazsa (Supabase'e ulaşılamazsa) yönetici de 404 görür; "bağlantı hatası" yazmak panelin varlığını söylerdi.
- Teslim 5 Ocak 2027. Hedef: 1 Ocak'ta yayında; kalan günler gösterime pay.

## Faz sonu notu
- Tamamlanma tarihi: 29.12.2026 (denetlenen kod `17380f0`) · PR 21: https://github.com/atesardavas/MotoLens/pull/21
- Claude denetimi (`17380f0`): `GEÇİŞE HAZIR`, P0/P1 yok. Tam Playwright turu 224 geçti, 3 atlandı. Üç P2 belgelerde işlendi; kod değişmedi.
- Yapılanlar: `/yonetim`, `/yonetim/kullanicilar`, hesap kapatma ve açma. Migration, yeni paket ve ayar değişikliği yok. Ayrıntılar: K-66.
- Test sonucu (29.12.2026, yerel): `lint`, `typecheck`, `format:check` geçti; `npm audit` 0 bulgu; Vitest 284/284; veritabanı 168/168. Playwright tam tur: 223 geçti, 3 atlandı, 1 kaldı. Kalan test, pencerenin `close` olayından önce Enter'a basıyordu; test düzeltildi ve 20 tekrarda 20 kez geçti. Düzeltmeden sonra tam tur yerelde yinelenmedi; CI'da çalışır.
- Ölçülmeyenler: axe-core taraması, Lighthouse, gerçek telefon, Safari ve ekran okuyucu.
- 4 ilke raporu:
  - Güvenlik: karşılandı. Yetki her istekte sunucuda okunur; negatif testler `admin.test.ts` ve `yonetim.spec.ts` içinde.
  - Performans: karşılandı. Sorgu sayısı sabit; JS ≤ 170 KB ve CLS ≤ 0,1 testleri geçti.
  - UX: karşılandı. Beş durum, 360 px, klavye ve onay penceresi denendi.
  - Tasarım: karşılandı. Var olan token ve bileşenler; 360, 768 ve 1280 px görüntüleri alındı.
- İlke çatışması: Panelin varlığını söylememek (güvenlik) için oturumu biten yönetici girişe yönlenmez, 404 görür.
