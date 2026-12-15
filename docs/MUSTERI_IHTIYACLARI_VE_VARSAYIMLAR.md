# Motolens — Fikir ve Müşteri İhtiyaçları

> **Önemli not:** Bu ödev kapsamında gerçek bir müşteri görüşmesi veya müşteri talep dokümanı verilmedi. Bu nedenle aşağıdaki müşteri ihtiyaçları, hedef kullanıcı profiline göre oluşturulmuş **ürün varsayımlarıdır**. Gerçek müşteri talebi gibi sunulmamalıdır. Ürün geliştirilirken kısa kullanıcı görüşmeleriyle doğrulanmalıdır.

## A) Proje fikri

AutoLens benzeri ilan inceleme yaklaşımını motosiklet, scooter ve benzeri iki tekerlekli motorlu araçlara uyarlamak. Kullanıcı ilan bilgilerini ve fotoğrafları ekler; Motolens, yalnızca fotoğraflarda görülebilen olası kusurları ve belirsizlikleri açıklayan bir ön değerlendirme raporu sunar.

## B) Varsayımsal müşteri isteği

**Hedef müşteri:** İkinci el motosiklet veya scooter satın almayı düşünen, teknik ekspertiz bilgisi sınırlı kişi.

**Müşterinin çözülmesini beklediğimiz problemi:** İlan fotoğraflarında hangi bölgeleri dikkatle incelemesi gerektiğini bilememek; çizik, kırık, pas veya eksik parça gibi görünür işaretleri gözden kaçırmak; satıcıya ve ustaya hangi soruları soracağını bilememek.

**Varsayımsal talep cümlesi:**

> “Bir motosiklet ilanını değerlendirirken fotoğraflarda görünen hasar veya şüpheli noktaları anlaşılır biçimde görmek istiyorum. Sistem bana kesin ekspertiz sonucu vermesin; neyin görüldüğünü, neyin fotoğraftan anlaşılamadığını ve satın almadan önce neleri kontrol ettirmem gerektiğini söylesin. Önceki analizlerimi de tekrar açabilmek istiyorum.”

## İhtiyaçların gereksinimlere dönüşümü

| Kullanıcı ihtiyacı | Motolens gereksinimi | Öncelik | Doğrulama yöntemi |
|---|---|---:|---|
| İlanı temel bilgileriyle kaydetmek | Marka, model, yıl, kilometre ve isteğe bağlı ilan fiyatı alanları | MVP | Form ve veri doğrulama testi |
| Fotoğraf eklemek | Sınırlandırılmış ve güvenli fotoğraf yükleme | MVP | Dosya türü/boyutu/erişim testleri |
| Görünür kusurları anlamak | Fotoğrafa dayalı AI bulguları; kanıt ve güven düzeyi | MVP | Örnek fotoğraf setiyle uzman incelemesi |
| Belirsizliği bilmek | Görülemeyen alanları “değerlendirilemedi” olarak raporlama | MVP | AI çıktı şeması ve olumsuz test |
| Sonucu tekrar görmek | Kullanıcıya özel analiz geçmişi | MVP | E2E ve sahiplik testi |
| İki aracı kıyaslamak | Yapılandırılmış karşılaştırma | Sonraki sürüm | Veri kaynağı ve eksik veri testi |
| Diğer kullanıcılardan görüş almak | Moderasyonlu topluluk ve oylama | Sonraki sürüm | Kötüye kullanım/moderasyon test planı |

## MVP başarı ölçütleri

- Yeni kullanıcı kayıt/giriş yaparak motosiklet bilgisi ve fotoğraf ekleyebilir.
- Analiz, yalnızca görsel kanıtla desteklenen bulguları ve belirsizlikleri gösterir.
- Kullanıcı kendi raporunu geçmişten açabilir ve silebilir.
- Başka kullanıcıların kayıtlarına, fotoğraflarına veya raporlarına erişim engellenir.
- Kullanıcı raporun ekspertiz yerine geçmediğini açıkça görür.

## Doğrulanması gereken sorular

Gerçek kullanıcı görüşmesi yapıldığında şu konular netleştirilmelidir: kullanıcıların en çok önem verdiği hasar türleri; analiz başına kabul edilebilir bekleme süresi ve ücret; yüklemek istedikleri fotoğraf sayısı; raporun hangi açıklama düzeyinde anlaşılır olduğu; Türk motosiklet pazarında hangi araç türlerinin önce desteklenmesi gerektiği. Bu cevaplar alınmadan ücretlendirme veya pazar büyüklüğü varsayımı yapılmamalıdır.
