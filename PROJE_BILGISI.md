# Motolens — Proje Tanımı (Product Brief)

## 1.1 Fikir ve müşteri ihtiyacı ayrımı

- **A) Fikir:** AutoLens benzeri fotoğraflı araç inceleme yaklaşımını motosiklet/scooter alanına uyarlamak.
- **B) Müşteri isteği:** Gerçek müşteri görüşmesi sağlanmadığı için hedef kullanıcı ihtiyacı varsayımsal olarak modellenmiştir. İkinci el motosiklet alıcısı fotoğraftaki görünür riskleri, belirsizlikleri ve satın alma öncesi kontrol adımlarını sade biçimde görmek ister. Ayrıntı ve doğrulama soruları `docs/MUSTERI_IHTIYACLARI_VE_VARSAYIMLAR.md` dosyasındadır.

## 1. Problem

İkinci el motosiklet veya scooter almak isteyen kişi, ilandaki fotoğraflardan neyi kontrol etmesi gerektiğini her zaman bilemez. İlan açıklaması eksik olabilir; fotoğraftaki çizik, kırık, pas, eksik parça veya tutarsızlıklar gözden kaçabilir. Kullanıcıya fotoğraf üzerinden görülebilen bulguları düzenli biçimde sunan bir karar destek aracına ihtiyaç vardır.

## 2. Ürün amacı

Motolens, kullanıcıya motosiklet ilanı hakkında yapılandırılmış bir ön değerlendirme sunar. Kullanıcı araç bilgilerini ve fotoğrafları girer; sistem görüntülerde seçilebilen bulguları, belirsizlikleri ve satın alma öncesi kontrol önerilerini raporlar.

## 3. Hedef kullanıcılar

- İlk kez ikinci el motosiklet alacak kişiler
- Birden fazla ilanı değerlendiren kullanıcılar
- Motosiklet alım öncesinde fotoğrafları sistematik incelemek isteyenler

## 4. Temel kullanıcı akışı

1. Kullanıcı kayıt olur veya giriş yapar.
2. “Yeni analiz” akışını açar.
3. Marka, model, model yılı, kilometre ve ilan fiyatı gibi bilgileri girer.
4. İzin verilen format ve boyutta fotoğraflar yükler.
5. Sistem verileri doğrular, güvenli depolar ve analiz isteği oluşturur.
6. Sunucu tarafındaki AI adaptörü yapılandırılmış analiz üretir.
7. Sunucu AI çıktısını şemaya göre doğrular ve raporu kaydeder.
8. Kullanıcı raporunu ve analiz geçmişini görüntüler.

## 5. MVP kapsamı

**Dahil:**
- Türkçe arayüz; mobil öncelikli responsive web deneyimi
- E-posta ile kayıt/giriş, çıkış ve şifre sıfırlama
- Kullanıcı profili ve kendi verileri
- Motosiklet/scooter bilgisi oluşturma, düzenleme, silme
- Her analiz için başlangıçta en fazla 6 fotoğraf (limit yapılandırılabilir)
- JPEG, PNG ve WebP dosya kabulü; kullanıcının seçtiği dosya başına başlangıç limiti 8 MB (tarayıcı küçültür, sunucu en fazla 4 MB kabul eder)
- AI raporunda yalnızca fotoğrafta gözlemlenebilen unsurlar
- Risk seviyesi: düşük / orta / yüksek / yetersiz kanıt
- Analiz geçmişi, hata durumları ve silme
- Hesap silme (kayıtlar ve fotoğraflarla birlikte)
- Açık uyarı: AI raporu ekspertiz değildir

**MVP dışında:**
- Canlı ilan sitesi tarama veya otomatik ilan kazıma
- Fotoğraftan kesin piyasa değeri veya fiyat tahmini
- Motorun iç mekanik durumu, kompresyon, fren/ABS, elektrik veya şasi sağlamlığına kesin hüküm
- Gerçek zamanlı topluluk sohbeti ve oylama
- Ödeme, abonelik, kredi veya reklam sistemi
- Native iOS/Android uygulaması

## 6. AI raporunun sınırları

AI yalnızca fotoğraflarda gerçekten seçilebilen görsel bulguları belirtmelidir. Görünmeyen bölümler için “kontrol edilemedi” demelidir. Fotoğraftan kilometre doğrulanamaz; kilometre ve yıl bilgileri yalnızca kullanıcının girdiği beyan olarak gösterilir. AI; şasi doğruluğu, motor içi aşınma, fren performansı, ABS, elektronik sistemler veya aracın mekanik güvenliği konusunda kesin sonuç veremez.

Rapor her bulgu için mümkünse şunları içermelidir: bulgu başlığı, gözlemlenen bölge, fotoğraf/kanıt referansı, açıklama, güven düzeyi ve satın alma öncesi önerilen fiziksel kontrol.

## 7. Başarı ölçütleri

- Kullanıcı kayıt olup giriş yapabilmeli.
- Kullanıcı kendi motosiklet kaydını ve fotoğraflarını oluşturabilmeli.
- Başarılı analiz, doğrulanmış bir JSON şemasına uygun rapor üretmeli.
- Kullanıcı başka bir kullanıcının kaydını, fotoğrafını veya raporunu okuyamamalı.
- Hatalı dosya ve başarısız AI isteği kullanıcıya anlaşılır biçimde gösterilmeli.
- Temel akış mobil ekranda yatay kaydırma gerektirmeden çalışmalı.
- Otomatik testler ve kritik manuel kontroller belgelenmeli.

## 8. Varsayımlar ve açık kararlar

- İlk pazar Türkiye; fiyat para birimi varsayılan TRY olsa da fiyat bilgisi analiz için bağlayıcı değildir.
- İlk dil Türkçe; çoklu dil sonraki sürüm konusu.
- İlk platform PWA özellikli web uygulaması.
- AI sağlayıcısı değiştirilebilir servis adaptörüyle bağlanacaktır. Model adı ve maliyet/kalite karşılaştırması FAZ-07 başında doğrulanacaktır.
- Silme davranışı belirlendi: `docs/KARAR_KAYITLARI.md` K-04. Yalnızca fotoğraf ve kişisel veri **saklama süresi** açıktır; yayın öncesinde netleştirilecektir (`docs/ACIK_KARARLAR.md` A-24).
- Fotoğraflarda plaka, yüz veya adres olabilir ve fotoğraflar yurt dışındaki bir AI servisine gidebilir. Geliştirmede yalnızca kendi veya izinli fotoğraflar kullanılır; gerçek kullanıcıdan önce KVKK için uzman görüşü alınır.
- Güncel açık kararların tam listesi: `docs/ACIK_KARARLAR.md`.

## 9. Ürün ilkeleri

1. **Dürüstlük:** Sistem emin olmadığı şeyi kesinmiş gibi sunmaz.
2. **Güvenlik:** Kullanıcı verisi varsayılan olarak özeldir.
3. **Kontrol:** Kullanıcı verisini görüntüleyebilir ve silebilir.
4. **Anlaşılabilirlik:** Teknik bulgular sade Türkçe ile açıklanır.
5. **Hız:** Büyük dosya yüklemeleri ve AI işlemleri kullanıcı arayüzünü kilitlemez.
6. **Ölçülülük:** MVP'de gerçekten gerekli olmayan özellikler eklenmez.
