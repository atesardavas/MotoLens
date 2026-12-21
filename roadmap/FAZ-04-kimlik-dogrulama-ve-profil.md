# FAZ-04 — Kimlik doğrulama ve profil

**Durum:** Bekliyor  
**Ön koşul:** FAZ-02, FAZ-03  
**Kapsam:** Yalnızca bu faz. Sonraki faza ait geliştirmeyi başlatma.

## Amaç
Bu fazın amacı: kimlik doğrulama ve profil adımını kontrollü ve test edilebilir şekilde tamamlamak.

## Yapılacaklar
- [ ] Supabase Auth e-posta kayıt/giriş/çıkış akışını kur.
- [ ] Şifre sıfırlama akışını kur: istek, e-posta bağlantısı, yeni şifre (K-04).
- [ ] Oturumun sunucu tarafında doğru okunmasını sağla.
- [ ] Korunan route ve yetkisiz kullanıcı yönlendirmesini ekle.
- [ ] Profil görüntüleme ve güvenli güncelleme formu ekle.
- [ ] Formlarda Zod doğrulaması ve anlaşılır hata mesajları kullan.
- [ ] Oturum yenileme, süresi dolmuş oturum ve çıkış senaryolarını test et.

## Üretilecek çıktılar
- Auth sayfaları ve server auth yardımcıları
- Profil ekranı ve doğrulama şemaları
- Auth akışı testleri

## Kabul kriterleri
- [ ] Kullanıcı hesap oluşturabilir, giriş ve çıkış yapabilir.
- [ ] Şifresini unutan kullanıcı bağlantıyla yeni şifre belirleyip giriş yapabilir; kullanılmış veya süresi dolmuş bağlantı reddedilir.
- [ ] Giriş yapmamış kişi korunan sayfaya erişemez.
- [ ] Bir kullanıcı başka profilin verisini okuyamaz/değiştiremez.
- [ ] Hatalı giriş ve ağ hataları kullanıcıya anlaşılır gösterilir.

## 4 Temel İlke Kontrolü (bu faza özel)
Genel kurallar: `docs/DORT_TEMEL_ILKE.md` ve `.claude/rules/`. Çatışmada öncelik: Güvenlik → Performans → UX → Tasarım.

### (i) Güvenlik
- [ ] **Ana odak.** Oturum sunucuda Supabase SSR yardımcılarıyla okunsun; çerezler HttpOnly/Secure (`@supabase/ssr` varsayılanı `httpOnly: false`; `cookieOptions` ile ayarla ve test et).
- [ ] Korunan route'lar hem middleware/proxy hem server tarafında kontrol edilsin.
- [ ] Giriş, kayıt ve şifre sıfırlama mesajları e-postanın varlığını ele vermesin; `?next=` yönlendirmesi yalnızca uygulama içi yollar.
- [ ] Giriş/kayıt/şifre sıfırlama için rate limit; parola kurallarını Supabase Auth ayarlarından yönet.
- [ ] Negatif testler: oturumsuz erişim, başka profili güncelleme, açık yönlendirme denemesi.

### (ii) Performans ve Hız
- [ ] Auth kontrolü her istekte gereksiz ağ çağrısı yapmasın; oturum okuma tek yerde olsun.
- [ ] Auth sayfaları hafif kalsın (gereksiz client JS yok).

### (iii) Kullanıcı Deneyimi (UX)
- [ ] **Ana odak.** Kayıt/giriş formlarında görünür etiket, alan bazlı hata, parola göster/gizle, gönderim sırasında loading.
- [ ] Süresi dolan oturumda kullanıcı açıklamayla giriş sayfasına yönlensin ve sonra kaldığı yere dönsün.
- [ ] E-posta doğrulama adımı açıkça anlatılsın.

### (iv) Front-End Tasarım Kalitesi
- [ ] Auth sayfaları tek birincil eylemli, ortalanmış ve tutarlı kart düzeninde olsun; token dışı değer yok.
- [ ] Ekran görüntüleri (360/768/1280) güncellensin.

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

- Tamamlanma tarihi: 
- Test sonucu: 
- Claude denetimi: Bekliyor
- 4 ilke raporu (Güvenlik / Performans / UX / Tasarım): 
- İlke çatışması ve seçilen çözüm: 
- Açık riskler:
