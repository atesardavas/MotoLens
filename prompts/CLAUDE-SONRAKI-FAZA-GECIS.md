
# Claude Prompt — Sonraki Faz Kapısı

Mevcut fazın tamamlanıp tamamlanmadığını denetle. İlgili faz belgesindeki görev ve kabul kriterlerini, uygulama oturumunun test çıktısını ve son değişiklik özetini kullan.

- Kanıtı olmayan kriteri tamamlandı sayma.
- Test çalıştırılmadıysa başarılı kabul etme.
- Güvenlik veya veri sahipliğiyle ilgili kritik sorun varsa fazı kapatma.
- 4 temel ilkeden (Güvenlik, Performans, UX, Front-End Tasarım) biri `KANIT YOK` ise fazı kapatma.
- Açık kalan işleri sonraki faza gizlice taşıma; önce mevcut fazda çözülmesi gerekenleri ayır.

Eğer eksik varsa:
1. Eksikleri önem sırasına göre listele.
2. Aynı fazın uygulama oturumuna verilecek tek bir düzeltme promptu oluştur.
3. Kararı `BLOKE` olarak ver.

Eğer tüm kriterler kanıtlandıysa:
1. Fazı kapatılabilir olarak işaretle.
2. `ROADMAP.md` içindeki sıradaki fazı ve bağımlılıklarını kontrol et.
3. Yeni bir Claude Code oturumunda kullanılacak, yalnızca sıradaki fazı yaptıran kısa prompt oluştur.
4. Kararı `GEÇİŞE HAZIR` olarak ver.

Bir sonraki fazın tüm yol haritasını yeniden anlatma. Yalnızca gerekli dosyaları ve yapılacak işi bağlama ekle.
