
# Kabul ve Test Standartları

## Test piramidi
- **Birim test:** Zod şemaları, yardımcı fonksiyonlar, AI çıktı parser'ı, risk sınıflandırma ve veri dönüşümleri.
- **Entegrasyon testi:** Supabase servisleri, owner kontrolü, storage policy, analiz endpointi ve hata davranışları.
- **E2E testi:** Kayıt/giriş, motosiklet oluşturma, fotoğraf yükleme, analiz başlatma, rapor görüntüleme ve silme.
- **Manuel kontrol:** Mobil ekran, kamera/galeri seçimi, klavye erişimi, loading/error state ve okunabilirlik.

## Faz başına kalite kapısı
1. Değişiklik için ilgili test yazılır.
2. Test komutları çalıştırılır ve çıktı kayıt altına alınır.
3. `lint`, `typecheck` ve uygun olduğunda `build` çalıştırılır.
4. Güvenlik değişikliklerinde negatif test yapılır.
5. 4 temel ilke kontrol listesi doldurulur.
6. Claude denetim sonucu kaydedilir.
7. Faz dosyasındaki kriterler kanıt olmadan işaretlenmez.

## Kritik negatif test örnekleri
- Oturum açmamış kullanıcı API'yi çağırıyor.
- Kullanıcı A, Kullanıcı B'nin motorcycle ID'sini kullanıyor.
- Kullanıcı A, Kullanıcı B'nin storage path'ini tahmin ederek dosya istiyor.
- İzin verilmeyen MIME/gerçek dosya içeriği yüklenmeye çalışılıyor.
- Dosya boyutu/adedi sınırı aşılıyor.
- AI yanıtı bozuk JSON, eksik alan veya izin verilmeyen değer döndürüyor.
- AI sağlayıcısı timeout veriyor veya rate limit uyguluyor.
- Kullanıcı analizini silerken Storage silme işlemi başarısız oluyor.

## Front-End tasarım kalitesi kontrolü
- Ana ekranların 360 / 768 / 1280 px Playwright ekran görüntüleri alınır ve önceki sürümle karşılaştırılır.
- Keyfi değer taraması: `grep -rnE "\[#|-\[[0-9]+px\]" src/` sonucu boş ya da gerekçeli olmalı.
- Her ekranda tek birincil eylem, sıralı başlık hiyerarşisi ve token tabanlı renkler kontrol edilir.

## 4 ilke kapısı
Her faz sonunda `docs/DORT_TEMEL_ILKE.md` Bölüm 7'deki kontrol listesi doldurulur. Bir ilke `KANIT YOK` ise faz kapanmaz.

## Performans kontrolü
- Mobil gerçek cihaz veya emülasyonda ana akış denenir.
- Görsel boyutları ve network istekleri incelenir.
- Büyük listelerde limit/sayfalama kullanılır.
- AI bekleme süresinde kullanıcı arayüzü kilitlenmez.
- Ölçüm olmadan “hızlı” veya “optimize edildi” iddiası yazılmaz.
