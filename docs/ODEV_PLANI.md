# Ödev Planı

**Dayanak (23.12.2026):** Kullanıcı projeyi ödev olarak teslim edecek, herkese açık bir uygulama olarak çıkarmayacak, ama ödevden sonra da saklamak istiyor. Karar kaydı: K-38.

**Hedef:** Hocanın D, E ve F şartları (`docs/OKUL_SARTLARI.md`) eksiksiz karşılansın; bunların istemediği işler ertelensin. Ertelenen iş silinmez, aşağıdaki listede durur.

## Takvim (teslim: 5 Ocak 2027)

| Tarih | Faz | Yapılacak en az iş |
|---|---|---|
| 28 Aralık (gecikti; plan 25 Aralık'tı) | 07 | Gerçek AI bağlanır, birkaç izinli fotoğrafla denenir |
| 29 Aralık | 08 | Rapor ekranı gerçek sonuçla |
| 31 Aralık | 09 | Geçmiş, analiz silme, hesap silme |
| 1–2 Ocak | 10 | Bütün testler tek turda, test raporu |
| 3 Ocak | 11 | Yayın: HTTPS adresi, bulut ayarları, canlı deneme |
| 4–5 Ocak | – | Pay: künye, ekran görüntüleri, hocaya gösterim |

Her faz yine ayrı oturumda uygulanır ve ayrı oturumda denetlenir (D-a şartı).

## Ödevde yapılmayacaklar (ödevden sonraya)

| İş | Neden ertelenebilir? |
|---|---|
| FAZ-12'nin topluluk ve piyasa kısımları | Hocanın şartlarında yok (A-27). Karşılaştırma teslime alındı (K-63) |
| Özel e-posta servisi (SMTP) ve e-posta şablonları | Hocaya e-postası önceden doğrulanmış bir deneme hesabı verilir. Yayında yeni kişinin kayıt e-postası gelmeyebilir; bu sınır hocaya söylenir |
| Çevrimdışı çalışma (service worker) | Yalnızca ad ve ikonla ana ekrana ekleme yapılır |
| KVKK uzman görüşü, saklama süresi (A-24) | Gerçek kullanıcı kabul edilmeyecek. **Uygulama başkalarına açılacaksa önce bu yapılır** (K-05) |
| Hata izleme servisi, görsel regresyon testi, tam ekran okuyucu denemesi | Hocanın şartlarında yok; var olan testler sürer |

Güvenlik kuralları gevşetilmez: sahiplik, RLS, sır yönetimi ve istek sınırları aynen kalır.

## Kullanıcıdan gerekenler

| Ne? | Ne zaman? |
|---|---|
| Basılı kapak sayfası (elle doldurulur; ortak alanlar README künyesiyle aynı) | Teslimde |
| Hocaya soru: `*.vercel.app` adresi alan adı şartı için yeterli mi? (A-03) | Kapandı: sorulmayacak (K-60) |
| Supabase ve Vercel panel ayarları | Tamam (29.12.2026); e-posta şablonları ertelendi |

## Ödevden sonra saklamak için

- Kod, veritabanı dosyaları ve belgeler GitHub'da durur; proje bunlardan yeniden kurulabilir.
- AI anahtarı teslimden sonra iptal edilir. Anahtar yokken analiz başlatma kendiliğinden kapanır, uygulamanın kalanı çalışır.
- Ücretsiz Supabase projesi kullanılmayınca durdurulabilir. Resmi belgeye göre 7 günlük düşük kullanımda durdurulur, bir yıl içinde panelden yeniden açılabilir (`docs/YAYINLAMA.md` Bölüm 7). Gösterimden bir gün önce canlı adres denenir.
