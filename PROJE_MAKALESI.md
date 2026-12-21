# MotoLens: Yapay Zekâ Destekli İkinci El Motosiklet Ön Değerlendirme Sistemi

## 1. Proje Özeti

MotoLens, ikinci el motosiklet veya scooter satın almayı düşünen kişilerin ilan fotoğraflarını daha düzenli ve bilinçli biçimde değerlendirmesine yardımcı olmak amacıyla tasarlanan yapay zekâ destekli bir karar destek uygulamasıdır. Kullanıcı, değerlendirmek istediği araca ait temel bilgileri ve fotoğrafları sisteme ekler. Sistem, fotoğraflarda seçilebilen görsel bulguları belirleyerek bunları açıklamalar, belirsizlikler ve satın alma öncesinde yapılması önerilen fiziksel kontrollerle birlikte raporlar.

MotoLens'in temel yaklaşımı, fotoğraflardan kesin olarak anlaşılamayan konularda hüküm vermek yerine gözlemlenebilen bulguları ve kontrol edilmesi gereken noktaları kullanıcıya açıkça göstermektir. Bu nedenle uygulama bir ekspertiz hizmeti veya aracın mekanik durumunu kesin olarak belirleyen bir sistem olarak konumlandırılmaz. Kullanıcının ilk değerlendirmesini destekleyen bir araçtır.

## 2. Problem Tanımı ve İhtiyaç

İkinci el motosiklet satın almak isteyen kişiler çoğu zaman ilk değerlendirmelerini internet ilanlarında bulunan fotoğraflar ve satıcının yazdığı açıklamalar üzerinden yapar. Ancak ilan fotoğrafları her zaman yeterli ayrıntıyı sunmayabilir. Fotoğraflarda görülebilen çizik, kırık, pas, eksik parça veya parçalar arasındaki görsel tutarsızlıklar alıcı tarafından fark edilmeyebilir. Ayrıca hangi bölgelerin daha dikkatli incelenmesi gerektiğini bilmeyen, özellikle ilk kez motosiklet alacak kişiler için fotoğrafları sistematik biçimde değerlendirmek zor olabilir.

İlan açıklamalarının eksik veya sınırlı olması da bu sorunu artırır. Alıcı, fotoğraflarda göremediği veya anlayamadığı noktalar hakkında hangi soruları sorması ve satın alma öncesinde hangi kontrolleri yaptırması gerektiği konusunda kararsız kalabilir. Birden fazla ilanı karşılaştırırken her aracı aynı ölçütlerle incelemek de zorlaşabilir.

MotoLens bu ihtiyaca odaklanır: İlan fotoğraflarında görülebilen unsurları yapılandırılmış biçimde sunmak, belirsiz kalan noktaları belirtmek ve kullanıcının fiziksel inceleme sırasında kontrol etmesi gereken alanları hatırlatmak. Projenin müşteri ihtiyacına ilişkin bu tanımı, gerçek müşteri görüşmelerinden elde edilmiş doğrulanmış bir sonuç değil, proje aşamasında modellenmiş bir kullanıcı ihtiyacıdır.

## 3. Projenin Amacı ve Hedefleri

Projenin temel amacı, ikinci el motosiklet alım sürecinin fotoğraf üzerinden yapılan ilk değerlendirme aşamasını daha anlaşılır, düzenli ve kontrollü hâle getirmektir. MotoLens, kullanıcının yalnızca genel bir yapay zekâ yorumu almasını değil; hangi görsel bulgunun nerede görüldüğünü, bu bulgunun ne kadar güvenilir değerlendirildiğini ve hangi konunun yerinde kontrol edilmesi gerektiğini anlamasını hedefler.

Bu amaç doğrultusunda sistemin hedefleri şunlardır:

- Kullanıcının motosiklet veya scooter bilgilerini ve ilgili fotoğrafları tek bir analiz sürecinde sunabilmesini sağlamak.
- Fotoğraflarda gözlemlenebilen bulguları düzenli ve anlaşılır bir raporda toplamak.
- Görüntüden doğrulanamayan konuları açıkça belirsiz veya kontrol edilemedi olarak belirtmek.
- Her bulgu için mümkün olduğunda ilgili fotoğrafı veya kanıtı, açıklamayı ve önerilen fiziksel kontrolü ilişkilendirmek.
- Kullanıcının önceki analizlerine ulaşabilmesini ve kendi kayıtlarını yönetebilmesini sağlamak.
- Kullanıcı verilerinin gizliliğini ve güvenliğini temel tasarım ilkesi olarak ele almak.

## 4. Hedef Kitle

MotoLens'in ilk hedef pazarı Türkiye, ilk arayüz dili Türkçedir. Ürünün hedeflediği başlıca kullanıcı grupları şunlardır:

**İlk kez ikinci el motosiklet alacak kişiler:** Motosikletin hangi bölümlerine bakmaları gerektiği konusunda deneyimi sınırlı olabilecek bu kullanıcılar, fotoğraflarda dikkat edilmesi gereken noktaları daha anlaşılır biçimde görmek ister.

**Birden fazla ilanı değerlendiren kişiler:** Farklı motosiklet ilanlarını incelerken her birini benzer başlıklar üzerinden değerlendirmek ve gözlemlenen bulguları düzenli biçimde takip etmek isteyen kullanıcılardır.

**Satın alma öncesinde fotoğrafları sistematik incelemek isteyen kişiler:** Motosiklet alımında belirli bir deneyimi olsa bile ilan fotoğraflarını düzenli bir kontrol yaklaşımıyla değerlendirmek, belirsiz alanları görmek ve fiziksel inceleme için kontrol noktaları oluşturmak isteyen kişilerdir.

Bu gruplar proje için belirlenmiş hedef kullanıcı profilleridir. Gerçek kullanıcı görüşmeleri ve kullanılabilirlik testleri yapılmadan bu profillerin ihtiyaçlarının doğrulandığı iddia edilmez.

## 5. Önerilen Çözüm ve Sistem Mimarisi

MotoLens, mobil öncelikli ve farklı ekran boyutlarına uyum sağlayan bir web uygulaması olarak planlanmıştır. Kullanıcı arayüzü, kullanıcı hesabı ve araç kayıtları, fotoğraf yükleme/depolama, yapay zekâ analiz servisi ve analiz raporları sistemin temel işlevsel parçalarını oluşturur.

### 5.1. Kullanıcı arayüzü

Kullanıcı Türkçe arayüz üzerinden kayıt olabilir veya hesabına giriş yapabilir. Ardından yeni analiz akışını başlatır ve değerlendirmek istediği motosikletin marka, model, model yılı, kilometre ve ilan fiyatı gibi temel bilgilerini girer. Bu bilgiler kullanıcının beyanıdır; özellikle kilometre ve model yılı fotoğraftan doğrulanmış bilgi olarak sunulmaz.

Arayüz, kullanıcının fotoğraf eklemesine, analiz sürecinin durumunu takip etmesine, raporunu görüntülemesine ve geçmiş analizlerine erişmesine imkân verecek şekilde tasarlanır. Deneyimin mobil cihazlarda da yatay kaydırma gerektirmeden kullanılabilmesi hedeflenir.

### 5.2. Veri doğrulama ve fotoğraf yükleme

Kullanıcı her analiz için başlangıçta en fazla altı fotoğraf yükleyebilir. Kabul edilen dosya biçimleri JPEG, PNG ve WebP'dir. Kullanıcının seçtiği kaynak dosya en fazla 8 MB olabilir. Tarayıcı fotoğrafı yüklemeden önce küçültür; sunucu dosya başına en fazla 4 MB kabul eder. Bu sınırlar yapılandırılabilir başlangıç değerleridir.

Yüklenen dosyalar sunucu tarafında tür ve boyut gibi kurallara göre doğrulanır. Uygun olmayan dosyalar analiz sürecine alınmaz ve kullanıcıya anlaşılır bir hata mesajı gösterilir. Fotoğraflar güvenli biçimde saklanır ve analiz isteğiyle ilişkilendirilir. Kullanıcıların yalnızca kendi kayıtlarına ve fotoğraflarına erişebilmesi temel erişim gereksinimidir.

### 5.3. Yapay zekâ analiz katmanı

Analiz isteği, sunucu tarafındaki yapay zekâ adaptörüne iletilir. Adaptör yaklaşımı, kullanılan AI sağlayıcısının uygulamanın geri kalanından ayrılmasını ve gerektiğinde sağlayıcının değiştirilebilmesini amaçlar. Kullanılacak modelin adı ile maliyet ve kalite karşılaştırmasının proje geliştirme sürecinde ayrıca doğrulanması planlanmıştır; bu nedenle belirli bir model bu makalede kesinleştirilmiş olarak gösterilmez.

AI katmanından beklenen çıktı, fotoğraflarda gerçekten seçilebilen görsel bulgularla sınırlıdır. Örneğin görüntüde belirgin biçimde görülebilen çizik, kırık, pas veya eksik parça gibi unsurlar raporlanabilir. Görünmeyen ya da fotoğraftan değerlendirilemeyen bölgeler için sistem tahminde bulunmak yerine “kontrol edilemedi” benzeri açık bir ifade kullanmalıdır.

### 5.4. Çıktı doğrulama ve raporlama

Yapay zekâ tarafından oluşturulan yanıt, kullanıcıya gösterilmeden önce sunucu tarafında tanımlı veri şemasına göre doğrulanır. Böylece raporun beklenen yapıda olması ve gerekli alanları içermesi hedeflenir. Her bulgu için mümkün olduğunda bulgu başlığı, gözlemlenen bölge, fotoğraf veya kanıt referansı, açıklama, güven düzeyi ve satın alma öncesinde önerilen fiziksel kontrol sunulur.

Risk seviyesi düşük, orta, yüksek veya yetersiz kanıt olarak ifade edilebilir. “Yetersiz kanıt” seçeneği, fotoğrafın bir konuda güvenilir değerlendirme yapmaya elverişli olmadığı durumları belirtmek için kullanılır. Rapor kaydedildikten sonra kullanıcı kendi analizini ve geçmiş raporlarını görüntüleyebilir.

### 5.5. Temel kullanıcı akışı

1. Kullanıcı kayıt olur veya giriş yapar.
2. Yeni analiz ekranını açar.
3. Motosikletin temel bilgilerini girer.
4. Belirlenen biçim ve boyut sınırlarına uygun fotoğrafları yükler.
5. Sistem girdileri doğrular, fotoğrafları güvenli biçimde saklar ve analiz isteğini oluşturur.
6. Sunucu tarafındaki AI adaptörü yapılandırılmış analiz çıktısı üretir.
7. Sunucu, AI çıktısını tanımlı şemaya göre doğrular ve raporu kaydeder.
8. Kullanıcı raporunu ve analiz geçmişini görüntüler.

## 6. MVP Kapsamı ve Kapsam Dışında Tutulanlar

İlk sürümün (MVP) kapsamı, temel kullanım senaryosunu çalışır hâle getirmek için gerekli işlevlerle sınırlandırılmıştır.

**MVP kapsamında planlanan özellikler:**

- Türkçe, mobil öncelikli ve responsive web arayüzü.
- E-posta ile kayıt, giriş, çıkış ve şifre sıfırlama.
- Kullanıcı profili ve kullanıcının kendi verilerini yönetebilmesi.
- Motosiklet/scooter kaydı oluşturma, düzenleme ve silme.
- Her analiz için başlangıçta en fazla altı fotoğraf yükleme.
- JPEG, PNG ve WebP dosyalarının kabul edilmesi: kaynak dosya en fazla 8 MB, tarayıcıda küçültüldükten sonra sunucuya gelen dosya en fazla 4 MB.
- Fotoğrafta gözlemlenebilen bulgulara dayalı AI raporu.
- Düşük, orta, yüksek ve yetersiz kanıt risk seviyeleri.
- Analiz geçmişi, hata durumlarının gösterilmesi ve kayıt silme.
- Hesabın, bağlı kayıtlar ve fotoğraflarla birlikte silinmesi.
- AI raporunun ekspertiz olmadığına ilişkin açık bilgilendirme.

**İlk sürümün kapsamı dışında tutulanlar:**

- İlan sitelerini canlı tarama veya ilanları otomatik kazıma.
- Fotoğraftan kesin piyasa değeri ya da fiyat tahmini üretme.
- Motorun iç mekanik durumu, kompresyon, fren/ABS, elektrik sistemi veya şasi sağlamlığı hakkında fotoğrafa dayanarak kesin hüküm verme.
- Gerçek zamanlı topluluk sohbeti ve kullanıcı oylaması.
- Ödeme, abonelik, kredi veya reklam sistemi.
- Yerel iOS veya Android uygulaması.

Bu sınırlar, ürünün ilk sürümde fotoğraflardan güvenilir biçimde ele alınabilecek ön değerlendirme görevine odaklanmasını sağlar.

## 7. Kullanıcıya ve Projeye Sağlaması Beklenen Kazanımlar

MotoLens'in kullanıcıya sağlaması beklenen başlıca kazanım, ilan fotoğraflarını daha sistematik inceleyebilmesidir. Sistem, gözlemlenebilen bulguları tek bir raporda topladığı için kullanıcının fotoğraflar arasında dağınık biçimde arama yapma ihtiyacını azaltmayı hedefler.

İkinci kazanım, belirsizliklerin görünür hâle gelmesidir. Sistem fotoğraftan anlaşılamayan mekanik veya güvenlik konularında kesin karar vermediğinde kullanıcı, hangi noktaların yerinde incelenmesi gerektiğini daha net görebilir. Böylece rapor, satın alma kararını kullanıcı adına veren bir sonuç değil, fiziksel kontrol ve uzman incelemesi için yol gösterici bir ön bilgi sunar.

Üçüncü kazanım, satın alma öncesi kontrolün düzenlenmesidir. Bulgularla ilişkilendirilen fotoğraf referansları ve önerilen kontroller, kullanıcının satıcıya soracağı soruları veya bir uzmana göstereceği noktaları belirlemesine yardımcı olabilir.

Proje açısından ise yapılandırılmış rapor formatı, kullanıcı kayıtları ve analiz geçmişi temel işlevlerin tutarlı biçimde geliştirilmesini sağlar. Sağlayıcıdan bağımsız AI adaptörü yaklaşımı, ileride farklı yapay zekâ servislerinin değerlendirilmesine imkân verecek şekilde tasarlanmıştır. Güvenli veri erişimi, anlaşılır hata mesajları ve mobil kullanılabilirlik de ürünün kalite hedefleridir.

Bu kazanımlar projenin hedefleridir; gerçek kullanım verileri ve test sonuçları elde edilmeden ölçülmüş başarı veya kanıtlanmış performans olarak sunulmaz.

## 8. Güvenlik, Gizlilik ve Sorumlu Kullanım

MotoLens'te kullanıcı verilerinin varsayılan olarak özel olması temel ilkedir. Kullanıcı yalnızca kendi motosiklet kayıtlarına, fotoğraflarına ve raporlarına erişebilmelidir. Sunucu tarafında doğrulama yapılması, erişim kontrollerinin uygulanması, dosya yükleme sınırlarının denetlenmesi ve kullanıcıya kendi verilerini silme olanağı verilmesi bu yaklaşımın parçalarıdır.

İlan fotoğraflarında plaka, yüz veya adres gibi kişisel bilgiler bulunabilir ve fotoğraflar analiz için yurt dışındaki bir AI servisine gidebilir. Bu durum kullanıcıya yüklemeden önce açıkça bildirilir. Geliştirme sürecinde yalnızca projeyi geliştirenin kendi fotoğrafları veya izinli fotoğraflar kullanılır. Gerçek kullanıcı kabul edilmeden önce Kişisel Verilerin Korunması Kanunu (KVKK) için uzman görüşü alınır.

AI raporlarının sınırları da güvenli ve sorumlu kullanımın bir parçasıdır. Fotoğraftan kilometre doğrulanamaz; kilometre ve yıl bilgileri kullanıcının girdiği beyan olarak ele alınır. Motor içi aşınma, kompresyon, fren performansı, ABS, elektronik sistemler, şasi doğruluğu veya aracın genel mekanik güvenliği yalnızca fotoğraflardan kesin olarak belirlenemez. Bu konular raporda doğrulanmış sonuç gibi sunulmamalıdır.

Bu nedenle MotoLens raporu ekspertiz raporu değildir ve profesyonel fiziksel incelemenin yerine geçmez. Kullanıcıya yalnızca fotoğraflarda görülebilen bulgular ve ayrıca kontrol edilmesi gereken noktalar hakkında destek sunar.

## 9. Başarı Ölçütleri

Projenin ilk sürümünün başarılı kabul edilebilmesi için aşağıdaki ölçütlerin karşılanması hedeflenir:

- Kullanıcı kayıt ve giriş işlemlerini gerçekleştirebilmelidir.
- Kullanıcı kendi motosiklet kaydını ve fotoğraflarını oluşturabilmelidir.
- Başarılı analiz, doğrulanmış bir JSON şemasına uygun rapor üretmelidir.
- Bir kullanıcı başka bir kullanıcının kaydını, fotoğrafını veya raporunu okuyamamalıdır.
- Hatalı dosya ve başarısız AI isteği kullanıcıya anlaşılır biçimde gösterilmelidir.
- Temel kullanıcı akışı mobil ekranda yatay kaydırma gerektirmeden çalışmalıdır.
- Otomatik testler ve kritik manuel kontroller belgelenmelidir.

Bu maddeler geliştirme ve test sürecinde doğrulanması gereken kabul hedefleridir.

## 10. Varsayımlar ve Açık Kararlar

Projenin ilk pazarı Türkiye, ilk dili Türkçe ve ilk platformu PWA özellikli web uygulaması olarak belirlenmiştir. Fiyat para birimi varsayılan olarak TRY düşünülebilir; ancak fiyat bilgisi AI analizinin doğruluğunu belirleyen bir veri olarak kullanılmaz. Çoklu dil desteği sonraki sürümlerde ele alınabilecek bir konudur.

AI sağlayıcısının değiştirilebilir bir servis adaptörü üzerinden bağlanması planlanmaktadır. Kullanılacak model ve maliyet/kalite dengesi ilgili geliştirme aşamasında araştırılıp doğrulanacaktır. Silme davranışı belirlenmiştir: kullanıcı bir analizi veya hesabını sildiğinde önce fotoğraf dosyaları, ardından ilgili kayıtlar veya hesap silinir. Fotoğraflar silinemezse kayıt ya da hesap da silinmez ve kullanıcı işlemi yeniden deneyebilir. Hesap silmeden önce şifre yeniden istenir. Fotoğraf ve kişisel verilerin saklama süreleri ise uygulama yayınlanmadan önce kesinleştirilmesi gereken açık bir karardır.

## 11. Sonuç

MotoLens, ikinci el motosiklet veya scooter alımında ilan fotoğraflarına dayalı ilk değerlendirmeyi desteklemek üzere tasarlanan yapay zekâ destekli bir web uygulamasıdır. Proje, fotoğraflarda görülebilen bulguları yapılandırılmış rapor hâline getirmeyi, belirsiz noktaları saklamamayı ve kullanıcıya satın alma öncesinde yapılabilecek fiziksel kontrolleri hatırlatmayı amaçlar.

Ürünün değeri, motosikletin tüm teknik durumunu fotoğraflardan kesin biçimde bildiğini iddia etmesinden değil; görünür bulguları, kanıtları ve belirsizlikleri birbirinden ayırarak kullanıcıya daha düzenli bir ön değerlendirme sunmasından gelir. Bu yaklaşım, MotoLens'in kapsamını gerçekçi tutarken güvenlik, dürüstlük, kullanıcı kontrolü ve anlaşılabilirlik ilkelerini de ürünün merkezine yerleştirir.
