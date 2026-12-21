---
paths:
  - "src/app/**/*.{ts,tsx}"
  - "src/components/**/*.{ts,tsx}"
  - "src/hooks/**/*.{ts,tsx}"
---

# (iii) UX ve Erişilebilirlik Rules

> (iii) KULLANICI DENEYİMİ (UX) — Motolens kullanıcı akışları, durum ekranları, formlar, hata mesajları, mobil kullanım ve WCAG 2.2 AA erişilebilirlik kuralları. — Yalnızca eşleşen dosyalarla çalışırken yüklenir.

Ayrıntı: `docs/DORT_TEMEL_ILKE.md` → Bölüm 4. Hedef kullanıcı teknik bilgisi az, ilk kez motosiklet alacak biri; her ekranı onun gözünden düşün.

## Durumlar
- Her veri ekranında 5 durumu tasarla: **yükleniyor, boş, hata, başarılı, devre dışı**. Yükleniyor durumunda düzen kaymasını önleyen iskelet (skeleton) kullan.
- Butonların disabled/loading durumu net olsun; işlem sürerken tekrar tıklama engellensin (çift gönderim yok).
- Boş durum ekranı ne yapılacağını söylesin ve tek bir eylem butonu sunsun (örn. “İlk analizini başlat”).

## Hata mesajları
- Formül: **Ne oldu + neden + ne yapabilirsin.** Örn. “Fotoğraf yüklenemedi. Dosya 8 MB'tan büyük. Daha küçük bir fotoğraf seçin.”
- Teknik kod, stack trace veya İngilizce sistem mesajı gösterme.
- Ağ hatasında “Tekrar dene” seçeneği sun; kullanıcının girdiği veri kaybolmasın.

## Formlar
- Görünür `label` (placeholder etiket yerine geçmez), gerekiyorsa kısa açıklama, alan bazlı hata mesajı.
- Doğrulama: alan terk edildiğinde (blur) ve gönderimde; her tuş vuruşunda kırmızı hata gösterme.
- Hata sonrası focus ilk hatalı alana taşınsın; hata özeti `aria-live` ile duyurulsun.
- Sayısal alanlarda `inputmode="numeric"`; km ve fiyat `Intl.NumberFormat('tr-TR')` ile gösterilsin (12.500 km, 185.000 ₺).
- Uzun formları mantıklı gruplara böl; zorunlu ve isteğe bağlı alanları açıkça belirt.

## Mobil kullanım
- Mobil öncelikli tasarla; **360 px** genişlikte yatay taşma olmamalı.
- Dokunma hedefleri en az **44×44 px**; yakın hedefler arasında yeterli boşluk.
- Birincil eylem başparmakla erişilebilir alanda olsun.
- Fotoğraf seçiminde `accept="image/jpeg,image/png,image/webp"` kullan; kamera ve galeri gerçek cihazda denensin.

## Fotoğraf yükleme ve AI bekleme
- Yükleme öncesi desteklenen formatlar, boyut sınırı, en fazla fotoğraf sayısı ve gizlilik açıklaması (“Fotoğraflarınızı diğer kullanıcılar göremez, konum bilgisi silinir. Analiz için yurt dışında olabilecek bir yapay zekâ servisine gönderilir; plaka, yüz veya adres görünmemesine dikkat edin”) gösterilsin.
- Dosya başına ilerleme, iptal, hata ve yeniden deneme durumu olsun.
- AI analizinde tahmini süre ve adımlar gösterilsin; kullanıcı sayfadan ayrılabilsin, sonuç geçmişte görünsün.

## Dürüst ve anlaşılır rapor
- Risk seviyesi yalnızca renkle anlatılmaz; metin + ikon da kullanılır.
- “Önem” ve “güven” ayrı kavramlar olarak gösterilsin; “yetersiz kanıt” yüksek güvenli sonuç gibi sunulmasın.
- “Bu rapor ekspertiz değildir” uyarısı görünür olsun, küçük puntoya gizlenmesin.

## Yıkıcı işlemler
- Silmeden önce ne silineceğini açıkça yazan onay iletişim kutusu göster; varsayılan focus “Vazgeç” üzerinde olsun.
- Karanlık örüntü (dark pattern) kullanma: gizli onay kutusu, yanıltıcı buton metni vb.

## Erişilebilirlik (WCAG 2.2 AA)
- Semantik HTML (`button`, `nav`, `main`, `form`), sıralı başlık hiyerarşisi, anlamlı `alt` metni.
- Klavye ile tüm akışlar kullanılabilir; görünür focus stili; mantıklı tab sırası; modal içinde focus tuzağı ve Esc ile kapanma.
- Metin kontrastı ≥ 4.5:1, büyük metin ve UI bileşenleri ≥ 3:1.
- Sayfa geçişinde focus ana başlığa taşınsın; durum değişiklikleri `aria-live` ile duyurulsun.
- `prefers-reduced-motion` tercihine uy.
- `eslint-plugin-jsx-a11y` uyarılarını bastırma; gerekçesiz `eslint-disable` yok.
