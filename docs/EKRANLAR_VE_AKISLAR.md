# Ekranlar ve Kullanıcı Akışları

Erişim ayrıntıları: `docs/TEHDIT_MODELI.md` → Bölüm 3. Route (sayfa adresi) adları plandır; FAZ-02'de iskeletler bu listeye göre kurulur.

## 1. Ekran listesi

**Sunucu** = sayfa sunucuda hazırlanır, tarayıcıya az JavaScript gider. **İstemci parçası** = tarayıcıda çalışan küçük etkileşimli bölüm. Bütün sayfalar varsayılan olarak sunucudadır.

| Route | Ekran | Erişim | İstemci parçası | Birincil eylem | Faz |
|---|---|---|---|---|---|
| `/` | Ana sayfa | Herkes | Yok | Hesap oluştur | 02 |
| `/ornek-rapor` | Örnek rapor (uydurma veri) | Herkes | Yok | Hesap oluştur | 15 |
| `/rehber` | İkinci el alma rehberi | Herkes | Yok | Hesap oluştur | 15 |
| `/hakkinda` | Proje hakkında | Herkes | Yok | Yok | 15 |
| `/gizlilik` | Gizlilik ve aydınlatma | Herkes | Yok | Ana sayfaya dön | 11 |
| `/kayit` | Kayıt | Oturumsuz | Form | Hesap oluştur | 02, 04 |
| `/giris` | Giriş | Oturumsuz | Form | Giriş yap | 02, 04 |
| `/sifremi-unuttum` | Şifre sıfırlama isteği | Oturumsuz | Form | Bağlantı gönder | 04 |
| `/dogrulama-gonder` | Yeni doğrulama bağlantısı | Oturumsuz | Form | Bağlantı gönder | 04 |
| `/sifre-yenile` | Yeni şifre | Sıfırlama bağlantısıyla | Form | Şifreyi kaydet | 04 |
| `/panel` | Dashboard | Sahibi | Yok | Yeni analiz başlat | 02 |
| `/motosikletler` | Motosiklet listesi | Sahibi | Yok (silme ayrıntıda, K-26) | Motosiklet ekle | 05 |
| `/motosikletler/yeni` | Yeni kayıt | Sahibi | Form | Kaydet | 05 |
| `/motosikletler/[id]` | Kayıt ayrıntısı | Sahibi | Silme onayı | Bu motosikleti analiz et | 05 |
| `/motosikletler/[id]/duzenle` | Düzenleme | Sahibi | Form | Değişiklikleri kaydet | 05 |
| `/analizler` | Geçmiş | Sahibi | Silme onayı, durum sorgusu | Yeni analiz başlat | 02, 09 |
| `/analizler/yeni` | Yeni analiz: motosiklet seçimi | Sahibi | Seçim formu | Devam et | 02, 06 |
| `/analizler/[id]` (`draft`) | Fotoğraf ekleme | Sahibi | Fotoğraf seçici ve ilerleme | Analizi başlat | 06 |
| `/analizler/[id]` (`pending`, `processing`, `failed`) | Analiz durumu | Sahibi | Durum sorgusu | Beklerken: Geçmişe git · Hatada: Tekrar dene | 02, 07 |
| `/analizler/[id]` (`completed`) | Rapor | Sahibi | Görsel büyütme, accordion | Kontrol listesine git * | 02, 08 |
| `/profil` | Profil ve hesap | Sahibi | Form, hesap silme onayı | Profili kaydet | 02, 04, 09 |
| `/yonetim` | Yönetim paneli | Yönetici; diğer herkes 404 | Kullanıcı, motosiklet, analiz sayıları; analiz durumları | Kullanıcıları gör | 14 |
| `/yonetim/kullanicilar` | Kullanıcılar | Yönetici; diğer herkes 404 | 20'şer hesap: e-posta, tarihler, sayılar, durum | Hesabı kapat / aç (satırda) | 14 |
| `not-found`, `error` | Hata sayfaları | Herkes | `error` için küçük parça | Ana sayfaya dön | 01 |

\* Rapordaki mevcut kontrol listesine kaydırır, veri kaydetmez. Liste kaydedilmez (K-40).

**Sayfa olmayan adresler (route handler):**

| Adres | İşi | Faz |
|---|---|---|
| `/auth/confirm` | E-posta doğrulama ve şifre sıfırlama bağlantısını karşılar | 04 |
| `/api/analyses/[id]/images` | Tek fotoğraf alır | 06 |
| `/api/analyses/[id]/images/[imageId]` | Fotoğrafı siler (`DELETE`); tam boy fotoğrafı açar (`GET`) | 06, 08 |
| `/api/analyses/[id]/status` | Analiz durumunu döner | 07 |

## 2. Akışlar

### 2.1 Kayıt ve giriş
**Başlangıç:** Ana sayfa → **Sonuç:** Panel açılır.
1. Kullanıcı e-posta ve şifresini girer.
2. "E-postanı kontrol et" ekranını görür; bağlantıya tıklar. (K-18)
3. Oturumu açılır ve panele gider. Sonraki girişlerde `/giris` ekranını kullanır.

| Hata dalı | Ekranda ne olur? |
|---|---|
| E-posta zaten kayıtlı | Yeni kayıtla aynı mesaj; kayıtlı olduğu söylenmez |
| Şifre veya e-posta yanlış | "E-posta veya şifre hatalı." Hangisi olduğu söylenmez |
| Bağlantının süresi dolmuş | Açıklama + "Yeni bağlantı gönder" |
| E-posta doğrulanmadan giriş | Yanlış şifreyle aynı mesaj; ikisinde de yeni bağlantı isteme yolu gösterilir |
| Supabase'e ulaşılamıyor | Kişisel sayfa açılmaz; girişte açıklama. Oturum silinmez |
| Çok fazla deneme | Ne kadar bekleneceği yazılır |
| Oturum süresi dolmuş | Açıklamayla girişe gider, sonra kaldığı sayfaya döner |

### 2.2 Şifre sıfırlama
**Başlangıç:** Girişte "Şifremi unuttum" → **Sonuç:** Yeni şifreyle panele girer.
1. E-postasını yazar.
2. "Bu adres kayıtlıysa bağlantı gönderdik" mesajını görür.
3. Bağlantıya tıklar, yeni şifresini kaydeder.

| Hata dalı | Ekranda ne olur? |
|---|---|
| E-posta kayıtlı değil | Aynı mesaj gösterilir |
| Bağlantı eski veya kullanılmış | Açıklama + yeni bağlantı isteme |
| Şifre kurala uymuyor | Alanın altında kural yazılır |

### 2.3 Motosiklet kaydı
**Başlangıç:** Motosiklet listesi → **Sonuç:** Kayıt listede görünür.
1. "Motosiklet ekle" der; bilgileri girer.
2. Kaydeder ve kayıt ayrıntısını görür. Daha sonra düzenleyebilir.

| Hata dalı | Ekranda ne olur? |
|---|---|
| Mantıksız yıl/km/fiyat | Alan bazlı hata; diğer bilgiler korunur |
| Ağ hatası | "Tekrar dene"; form silinmez |
| Kayıt başkasına ait veya yok | "Bulunamadı" sayfası |
| Bağlı analizi olan kaydı silme | Onay penceresi analizlerin ve fotoğrafların da silineceğini yazar; bir analiz silinemezse motosiklet kalır (K-13, K-49) |

### 2.4 Yeni analiz
**Başlangıç:** Panel → **Sonuç:** Rapor hazır olur veya anlaşılır bir hata görünür.
1. Motosikletini seçer; yoksa önce kayıt ekler.
2. Taslak analiz (`draft`) oluşur, fotoğraf ekranı açılır.
3. Format, boyut, adet ve gizlilik bilgisini görür; 1–6 fotoğraf ekler. Fotoğraflar tarayıcıda küçültülür ve tek tek yüklenir.
4. "Analizi başlat" der; en geç 1 saniyede bekleme ekranını görür.
5. Bekleyebilir veya sayfadan ayrılabilir. Sonuç geçmişte de görünür.

| Hata dalı | Ekranda ne olur? |
|---|---|
| Desteklenmeyen tür, 8 MB'tan büyük kaynak, 7. fotoğraf | Yalnızca o dosya reddedilir ve neden yazılır |
| Küçültülen fotoğraf hâlâ 4 MB'tan büyük | Bir kez daha sıkıştırılır (K-29). Yine büyükse gönderilmez; neden yazılır ve diğer fotoğraflar sürer |
| Bir fotoğraf yüklenemedi | O dosyada "Tekrar dene"; diğerleri sürer |
| Hiç fotoğraf yok | "Analizi başlat" kapalıdır ve nedeni yazılıdır |
| Kullanıcı yarıda bıraktı | Aynı motosikleti seçince taslağı açılır (K-27); geçmişte "Devam et / Sil" ile görünür |
| Günlük sınır doldu | Ne zaman yeniden deneyebileceği yazılır |
| AI hatası, timeout, geçersiz çıktı veya takılan iş | `failed`; "Tekrar dene". Yarım rapor gösterilmez |

### 2.5 Rapor okuma
**Başlangıç:** Bekleme ekranı veya geçmiş → **Sonuç:** Kullanıcı neyi kontrol ettireceğini bilir.
1. "Ekspertiz değildir" uyarısını ve özeti görür: genel risk ve kanıt kalitesi.
2. Bulguları okur; her birinden ilgili fotoğrafa geçer.
3. "Fotoğraftan değerlendirilemez" bölümünü ve kontrol listesini görür.

| Hata dalı | Ekranda ne olur? |
|---|---|
| Fotoğraflar yetersiz | "Yetersiz kanıt"; düşük risk gibi gösterilmez |
| Hiç bulgu yok | "Görünür bulgu yok; bu, sorun olmadığı anlamına gelmez" |
| Fotoğraf bağlantısının süresi doldu | Sayfa yenilenince yeni bağlantı üretilir |

### 2.6 Geçmiş
**Başlangıç:** Panel veya menü → **Sonuç:** Eski rapor açılır.
1. Analizler yeniden eskiye, sayfa başına en fazla 20 kayıtla listelenir.
2. Kullanıcı durumuna göre raporu açar, taslağa devam eder veya tekrar dener. Süren analiz bitince liste kendiliğinden yenilenir.

| Hata dalı | Ekranda ne olur? |
|---|---|
| Hiç analiz yok | "Yeni analiz başlat" |
| Liste yüklenemedi | Neden + "Tekrar dene" |

### 2.7 Analiz silme
**Başlangıç:** Geçmiş veya rapor → **Sonuç:** Rapor ve fotoğraflar kalıcı olarak silinir.
1. Onay penceresi neyin silineceğini yazar; varsayılan seçim "Vazgeç".
2. Önce fotoğraflar, sonra kayıt silinir; kayıt listeden kalkar. Çalışan analiz de silinebilir; günlük hak geri gelmez.

| Hata dalı | Ekranda ne olur? |
|---|---|
| Fotoğraflar silinemedi | Kayıt kalır; "Silme tamamlanamadı". Tamamlanmamış analiz geçmişte "Silme yarım kaldı" diye görünür (K-47) |
| Kayıt zaten silinmiş | "Bulunamadı"; geçmişe dönüş |

### 2.8 Hesap silme
**Başlangıç:** Profil → **Sonuç:** Hesap, kayıtlar ve fotoğraflar silinir; oturum kapanır.
1. Neyin silineceği ve geri alınamayacağı yazılır.
2. Kullanıcı şifresini yeniden girer ve onaylar.
3. Önce fotoğraflar, sonra hesap ve bağlı kayıtlar silinir; ana sayfaya döner.

| Hata dalı | Ekranda ne olur? |
|---|---|
| Şifre yanlış | Hiçbir şey silinmez; 15 dakikada 5 deneme (K-50) |
| Fotoğraflar silinemedi | Hesap silinmez; "Tekrar dene" |

## 3. Kullanıcının kafasını karıştıracak 3 nokta

Hedef kullanıcı ilk kez motosiklet alan kişidir. Gerçek kullanıcı görüşmesi yapılmadığı için bunlar varsayımdır.

| Nokta | Çözüm |
|---|---|
| **"Düşük risk" = "Alabilirim" sanmak** | Risk etiketinin yanında "yalnızca fotoğrafta görünenlere göre" yazar. Değerlendirilemeyen konular aynı ekranda gösterilir |
| **"Önem" ile "güven"i karıştırmak** | Sade cümle kullanılır: "Sorun gerçekse ne kadar ciddi?" ve "Fotoğraftan ne kadar emin?" İki ayrı gösterim |
| **Hangi fotoğrafı çekeceğini bilmemek** | Yükleme ekranında kısa öneri listesi: sağ yan, sol yan, ön, arka, motor bölgesi, gösterge. Zorunlu değildir |

## 4. Görsel yön

**Üç anahtar kelime:** güvenilir, sade, teknik.

- **Güvenilir:** Belirsizlik saklanmaz; uyarılar okunur boyuttadır.
- **Sade:** Her ekranda tek ana eylem, günlük Türkçe.
- **Teknik:** Bir ustanın kontrol formu gibi düzenli, bölge bölge ilerleyen rapor.

**AutoLens'ten farkımız:**
- İçerik motosiklete özeldir: grenaj, egzoz, zincir, jant, gidon gibi bölgeler.
- Raporun merkezinde puan değil, "ne görüldü, ne görülemedi, ne kontrol edilmeli" sorusu vardır.
- Topluluk oylaması ve piyasa eğilimi MVP'de yoktur.
- Renk, logo, metin ve düzen sıfırdan hazırlanır; AutoLens'ten alınmaz. Renk ve yazı tipi FAZ-02'de seçilir.
