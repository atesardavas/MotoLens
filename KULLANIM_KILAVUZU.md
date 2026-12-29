# Motolens Kullanım Kılavuzu

Motolens, ikinci el motosiklet veya scooter alırken ilan fotoğraflarını okumana yardım eden bir web uygulamasıdır. Bu kılavuz, hesap açmaktan raporu okumaya kadar bütün adımları anlatır.

**Adres:** https://motolens-gilt.vercel.app

> **Önemli:** Rapor ekspertiz veya muayene değildir. Yalnızca fotoğrafta görülebilenleri değerlendirir. Motorun içi, fren gücü, şasinin doğruluğu ve kilometrenin gerçekliği fotoğraftan anlaşılmaz.

## İçindekiler

1. [Başlamadan önce](#1-başlamadan-önce)
2. [Hesap açma ve giriş](#2-hesap-açma-ve-giriş)
3. [Menüler ve tema](#3-menüler-ve-tema)
4. [Motosiklet ekleme](#4-motosiklet-ekleme)
5. [Fotoğraf yükleme ve analiz](#5-fotoğraf-yükleme-ve-analiz)
6. [Raporu okuma](#6-raporu-okuma)
7. [Geçmiş ve karşılaştırma](#7-geçmiş-ve-karşılaştırma)
8. [Silme ve gizlilik](#8-silme-ve-gizlilik)
9. [Sorun çözme](#9-sorun-çözme)

## 1. Başlamadan önce

- Güncel bir tarayıcı ve internet bağlantısı yeterlidir. Telefonda ve bilgisayarda çalışır; kurulum gerekmez.
- Hesap açmadan **Örnek rapor**, **Alım rehberi**, **Hakkında** ve **Gizlilik** sayfalarını gezebilirsin.
- Analiz için bir hesap, motosikletin bilgileri ve en az bir fotoğraf gerekir.

![Ana sayfa](tests/visual/ekranlar/ana-sayfa-1280.png)

## 2. Hesap açma ve giriş

### Hesap açma
1. Ana sayfada **Hesap oluştur** düğmesine bas.
2. E-postanı ve en az 8 karakterlik bir şifre yaz. Çok kolay tahmin edilen şifreler kabul edilmez.
3. **Hesap oluştur** düğmesine bas.
4. E-postana gelen bağlantıya tıkla. Hesabın doğrulanır ve panel açılır. Bağlantı 1 saat geçerlidir.

E-posta birkaç dakika içinde gelmezse gereksiz (spam) klasörüne bak.

<img src="tests/visual/ekranlar/kayit-360.png" alt="Hesap oluşturma ekranı" width="280">

### Giriş, çıkış ve şifre sıfırlama
- **Giriş:** Üst menüde **Giriş yap**; e-posta ve şifreni yaz.
- **Şifreni unuttuysan:** Giriş sayfasında **Şifremi unuttum** bağlantısına bas ve e-postanı yaz. Gelen bağlantıyla yeni şifreni belirle.
- **Çıkış:** Üç çizgi menüde **Çıkış yap**. Geniş ekranda düğme üst menüde de vardır.

## 3. Menüler ve tema

| Bölüm | Ne yapar? |
|---|---|
| **Panel** | Son analizlerin ve risk etiketlerinin anlamı |
| **Motosikletler** | Kaydettiğin araçlar |
| **Analizler** | Bütün analizlerin, taslaklar ve karşılaştırma |
| **Profil** | Görünen adın ve hesap silme |

- Telefonda bu dört bölüm ekranın altındadır. Geniş ekranda üsttedir.
- **Üç çizgi menüde** tanıtım sayfaları, tema düğmesi ve çıkış bulunur. Esc tuşuyla kapanır.
- **Karanlık temaya geç / Açık temaya geç** düğmesi görünümü değiştirir. Seçimin hatırlanır; seçim yapmazsan cihazının ayarı geçerlidir.

<img src="tests/visual/ekranlar/panel-360.png" alt="Panel ekranı" width="280">

## 4. Motosiklet ekleme

1. **Motosikletler** bölümünü aç. İlk kaydında **İlk motosikletini ekle**, sonrakilerde **Motosiklet ekle** düğmesine bas.
2. Türü (motosiklet veya scooter), markayı, modeli ve model yılını yaz.
3. İstersen kilometre, fiyat, ilan bağlantısı ve notlarını ekle. Bilmediklerini boş bırak.
4. **Kaydet** düğmesine bas.

Kaydı daha sonra **Bilgileri düzenle** ile değiştirebilirsin. Motolens yazdığın bilgilerin doğruluğunu denetlemez ve ilan bağlantısını açmaz.

<img src="tests/visual/ekranlar/motosiklet-ekle-360.png" alt="Motosiklet ekleme formu" width="280">

## 5. Fotoğraf yükleme ve analiz

1. Panelde veya **Analizler** bölümünde **Yeni analiz başlat** düğmesine bas. İlk analizinde paneldeki düğmenin adı **İlk analizini başlat** olur.
2. Motosikletini seç, **Devam et** de.
3. **Fotoğraf seç veya çek** alanına bas ve fotoğraflarını ekle.
4. Fotoğraflar yüklenince **Analizi başlat** düğmesine bas. Bundan sonra fotoğraflar değiştirilemez.
5. Bekleme ekranında kalabilir veya sayfadan ayrılabilirsin. Sonuç **Analizler** bölümünde de görünür.

<img src="tests/visual/ekranlar/fotograf-ekle-360.png" alt="Fotoğraf ekleme ekranı" width="280">

### Fotoğraf kuralları

| Kural | Değer |
|---|---|
| Fotoğraf sayısı | En az 1, en fazla 6 |
| Dosya türü | JPEG, PNG veya WebP |
| Dosya boyutu | Dosya başına en fazla 8 MB |

### İyi sonuç için
- Altı açıyı çek: sağ yan, sol yan, ön, arka, motor bölgesi ve gösterge.
- Gündüz ışığında ve yakından çek.
- Plaka, yüz veya adres görünen fotoğraf ekleme.
- Yalnızca kendi çektiğin veya kullanma izni aldığın fotoğrafları yükle.

Yarım bıraktığın analiz taslak olarak durur; **Analizler** bölümünde **Devam et** ile açılır.

### Günlük sınır
Bir kullanıcı günde en fazla 5 analiz başlatabilir. **Tekrar dene** de bu sayıya girer. Uygulamanın tamamında günlük sınır 10'dur; dolduysa ne zaman yeniden deneyebileceğin ekranda yazar.

## 6. Raporu okuma

![Rapor ekranı](tests/visual/ekranlar/ornek-rapor-1280.png)

*Görüntü, sitedeki örnek rapordur; içindeki motosiklet ve değerler uydurmadır.*

| Bölüm | Ne anlatır? |
|---|---|
| **Genel sonuç** | Risk etiketi, kısa özet ve kanıt kalitesi |
| **Fotoğrafta görülenler** | Her bulgu: ne göründü, ne kadar ciddi, fotoğraftan ne kadar emin, neyi kontrol etmelisin |
| **Fotoğraflar** | Bulgunun hangi fotoğrafta olduğu |
| **Fotoğraftan değerlendirilemeyenler** | Raporun göremediği konular |
| **Almadan önce kontrol ettir** | Ustaya götüreceğin kontrol listesi |

### Risk etiketleri

| Etiket | Anlamı |
|---|---|
| **Düşük risk** | Fotoğraflarda ciddi bir iz seçilmedi. "Alabilirsin" demek değildir. |
| **Orta risk** | Almadan önce kontrol ettirmen gereken izler var. |
| **Yüksek risk** | Masraf veya güvenlik sorunu çıkarabilecek izler var. |
| **Yetersiz kanıt** | Fotoğraflar yetmedi. Riskin düşük mü, yüksek mi olduğu bilinmiyor. |

Yapay zekâ yanılabilir: olmayan bir izi yazabilir veya olanı kaçırabilir. Kararını ustaya gösterdikten sonra ver.

## 7. Geçmiş ve karşılaştırma

**Analizler** bölümünde en yeni analiz en üsttedir.

| Durum | Ne yapabilirsin? |
|---|---|
| **Taslak** | **Devam et** ile fotoğraf ekle |
| **İnceleniyor** | **Durumu gör**; bitince liste kendiliğinden yenilenir |
| **Rapor hazır** | **Raporu aç** |
| **Tamamlanamadı** | **Neden ve tekrar dene** |

**İki motosikleti karşılaştırmak için:**
1. **Analizler** bölümünde **Karşılaştır** düğmesine bas.
2. Birinci motosikleti, sonra ikinciyi seç.
3. Riskler, bulgular, kilometre ve fiyat yan yana gelir. Motolens hangisini alacağını söylemez.

Karşılaştırma için iki motosikletin de hazır raporu olmalıdır.

![Karşılaştırma ekranı](tests/visual/ekranlar/karsilastirma-1280.png)

## 8. Silme ve gizlilik

- **Analiz silme:** Analizin yanındaki **Sil** düğmesi raporu ve fotoğraflarını siler. Motosiklet kaydın durur.
- **Motosiklet silme:** Motosikletin sayfasında **Motosikleti sil**. Bağlı analizler ve fotoğraflar da silinir.
- **Hesap silme:** **Profil** bölümünde **Hesabı sil**. Şifren yeniden istenir; bütün kayıtların ve fotoğrafların silinir.

Silme işlemleri geri alınamaz.

Fotoğraflarını diğer kullanıcılar göremez ve konum bilgisi silinir. Analiz başlayınca fotoğrafların ve motosiklet bilgilerin (notların hariç) Google'ın yurt dışındaki yapay zekâ servisine gönderilir. Ayrıntı sitedeki **Gizlilik** sayfasındadır.

## 9. Sorun çözme

| Sorun | Çözüm |
|---|---|
| Doğrulama e-postası gelmedi | Gereksiz klasörüne bak. Gelmediyse giriş sayfasından yeni bağlantı iste. |
| Giriş yapılamıyor | E-posta ve şifreni kontrol et. E-postanı doğrulamadıysan önce doğrula. |
| "Çok fazla deneme" yazıyor | Ekranda yazan süre kadar bekle. |
| Fotoğraf eklenmedi | Türünü ve boyutunu kontrol et. Neden, dosyanın yanında yazar. |
| Fotoğraf yüklenemedi | Bağlantını kontrol et, o fotoğrafta **Tekrar dene** de. Diğerleri etkilenmez. |
| **Analizi başlat** kapalı | En az bir fotoğrafın yüklenmesini bekle. Nedeni düğmenin yanında yazar. |
| Analiz tamamlanamadı | **Neden ve tekrar dene** ile nedenini oku ve yeniden başlat. |
| "Yetersiz kanıt" çıktı | Daha net ve farklı açılardan fotoğraflarla yeni analiz başlat. |

---

Bu uygulama bir okul ödevidir. Ekran görüntülerindeki motosikletler, adresler ve değerler örnek veridir.
