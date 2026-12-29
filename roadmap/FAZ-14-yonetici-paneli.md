# FAZ-14 — Yönetici paneli

**Durum:** Planlandı  
**Ön koşul:** FAZ-12, FAZ-13 (tamamlandı)  
**Kapsam:** Yalnızca bu faz. Kararlar: K-66.

## Amaç
Hocanın istediği "admin tarafı": yetkili kişi uygulamanın genel durumunu ve kullanıcı listesini görür, bir hesabı kapatır ve yeniden açar.

## Yapılacaklar
- [ ] Yönetici yetkisi: Supabase'teki `app_metadata.role = "admin"`. Her yönetici isteğinde Supabase'ten yeniden okunur (`requireAdmin`), oturum belgesindeki değere güvenilmez.
- [ ] `/yonetim`: kullanıcı, motosiklet ve analiz sayıları; analizlerin durumlara dağılımı.
- [ ] `/yonetim/kullanicilar`: 20'şer kayıtlık liste. E-posta, kayıt tarihi, son giriş, motosiklet ve analiz sayısı, hesabın durumu.
- [ ] "Hesabı kapat" (onay penceresiyle) ve "Hesabı aç".
- [ ] Kapatılmış hesapla giriş: yanlış şifreyle aynı mesaj (T-11).
- [ ] Giriş noktası: yalnızca yöneticinin Profil sayfasında "Yönetim paneli" bağlantısı. Alt menüye beşinci sekme eklenmez.
- [ ] `/gizlilik` metnine yöneticinin neyi gördüğü ve neyi görmediği yazılır.
- [ ] Hocaya gösterilecek yönetici hesabının yetkisi bulutta verilir (**kullanıcı onayı ve hangi hesap olduğu gerekir**).

## Kabul kriterleri
- [ ] Oturumsuz ziyaretçi ve normal kullanıcı `/yonetim` altında gerçek 404 alır; panelin varlığı söylenmez.
- [ ] Normal kullanıcı kendi yetkisini yükseltemez.
- [ ] Yönetici işlemi, düğme gizlenerek değil sunucuda yetki denetlenerek korunur; değiştirilen istek reddedilir.
- [ ] Yönetici kendi hesabını ve başka bir yöneticinin hesabını kapatamaz.
- [ ] Yetkisi alınan yönetici sonraki istekte paneli açamaz.
- [ ] Kapatılan hesapla giriş yapılamaz; açılınca yapılır. Veri silinmez.
- [ ] Panelde fotoğraf, rapor, not, ilan bağlantısı ve motosiklet adı görünmez; sunucu bu alanları sorguya da koymaz.

## 4 Temel İlke Kontrolü (bu faza özel)

### (i) Güvenlik
- [ ] **Ana odak.** Yukarıdaki yetki kriterlerinin her biri için negatif test; istek sınırı; e-posta loga yazılmaz.
- [ ] `docs/TEHDIT_MODELI.md` erişim tablosuna yönetici sütunu ve "yetki yükseltme" tehdidi eklenir.

### (ii) Performans ve Hız
- [ ] Liste 20'şer kayıt; sorgu sayısı kullanıcı sayısıyla artmaz. Yeni sayfalar JS bütçe testinde (≤ 170 KB).

### (iii) Kullanıcı Deneyimi (UX)
- [ ] Beş durum, 360 px, klavye, onay penceresi. Kapatmanın ne yaptığı ve en geç ne zaman geçerli olduğu yazar.

### (iv) Front-End Tasarım Kalitesi
- [ ] Var olan token ve bileşenler; yeni paket yok.

## Kapsam dışı
- Kullanıcıyı veya verisini silme, içerik görüntüleme, yetki verme ekranı, işlem geçmişi tablosu, grafikler.

## Teknik temel (29.12.2026'da yerelde denendi)
- Kullanıcı `app_metadata` alanını kendisi değiştiremiyor.
- `ban_duration` yeni girişi ve oturum yenilemeyi reddediyor (`user_banned`); `"none"` hesabı açıyor.
- Sayılar `profiles` üzerinden tek sorguda geliyor (`motorcycles(count)`, `analyses(count)`). **Migration gerekmiyor.**

## Açık riskler
- Kapatılan kullanıcının açık oturumu, belgesinin süresi dolana kadar (en çok 1 saat) çalışabilir. Silinen hesaptaki sınırla aynıdır.
- Yönetici hesabının şifresi ele geçirilirse bütün e-posta adresleri görülür. Şifre güçlü ve bu hesaba özel olmalıdır.
- Teslim 5 Ocak 2027. Hedef: 1 Ocak'ta yayında; kalan günler gösterime pay.

## Faz sonu notu
- Tamamlanma tarihi:
