
# Claude Prompt — Kod İncelemesi (Gerektiğinde)

Aşağıdaki diff/değişen dosyaları Motolens kurallarına göre incele. Amacın kodu yeniden yazmak değil, hata ve risk bulmaktır.

Öncelik sırası:
1. Güvenlik açığı veya başka kullanıcı verisine erişim
2. Veri kaybı/yanlış sahiplik/yanlış rapor
3. Çalışma zamanı hatası ve bozuk kullanıcı akışı
4. Performans sorunu (`06-performance.md` bütçeleri)
5. Erişilebilirlik ve UX sorunu (`03-ux-accessibility.md`)
6. Front-end tasarım kalitesi: token dışı değer, bileşen tekrarı, hiyerarşi (`07-frontend-design-quality.md`)
7. Stil ve bakım kolaylığı

Her bulgu için dosya ve mümkünse satır aralığı, neden sorun olduğu, tekrarlama koşulu ve en küçük düzeltme önerisini yaz. Gerçek sorun olmayan stil tercihlerini bug olarak sunma. Sadece kanıtlı bulguları belirt. Kod veya test çalıştırmadıysan bunu açıkça yaz.
