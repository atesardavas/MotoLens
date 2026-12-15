# Core Rules

> Motolens için tüm görevlerde geçerli temel geliştirme, kapsam ve 4 temel ilke öncelik kuralları. — Her oturumda otomatik yüklenir.

## 4 Temel İlke (her görevde öncelikli)
Motolens'te her değişiklik şu dört ilkeye göre yapılır ve raporlanır. Ayrıntılar ve ölçülebilir hedefler: `docs/DORT_TEMEL_ILKE.md`.

1. **(i) Güvenlik** → `01-security.md`
2. **(ii) Performans ve Hız** → `06-performance.md`
3. **(iii) Kullanıcı Deneyimi (UX)** → `03-ux-accessibility.md`
4. **(iv) Front-End Tasarım Kalitesi** → `07-frontend-design-quality.md`

- Çatışmada öncelik sırası: **Güvenlik → Performans → UX → Tasarım.** Güvenlikten hiçbir gerekçeyle ödün verme.
- Kod yazmadan önce aktif faz dosyasındaki **“4 Temel İlke Kontrolü”** bölümünü oku; o maddeleri görev listesinin parçası say.
- Her yanıtın sonunda kısa bir **4 ilke raporu** ver: her ilke için “karşılandı / kısmen / uygulanmadı + kanıt (test, komut, dosya)”.
- Bir ilkeyi geçici olarak karşılayamıyorsan sessizce geçme; nedenini ve telafi planını faz dosyasının “Açık riskler” kısmına yaz.

## Genel kurallar
- Her zaman `PROJE_BILGISI.md`, `ROADMAP.md` ve aktif faz dosyasını esas al.
- Yalnızca istenen aktif fazı uygula; sonraki fazın kodunu erken yazma.
- Mevcut dosyaları ve kullanıcı değişikliklerini incelemeden silme/yeniden oluşturma.
- TypeScript strict kullan; `any` kullanma. Kaçınılmazsa dar kapsamlı gerekçe ve alternatif belirt.
- Sürümleri `TEKNOLOJI_KARARLARI.md` → “Sürüm kararları” tablosuna göre kur; ana sürümü kendiliğinden değiştirme.
- Gereksiz paket, soyutlama, global state veya tekrar eden kod ekleme. Yeni paket eklemeden önce boyutunu ve gerekçesini yaz.
- UI metinleri Türkçe ve sade olsun. Teknik isimler kodda tutarlı İngilizce olabilir.
- Gerçek dışı demo verisini üretim akışına koyma; mock ise açıkça işaretle.
- Çalıştırılmayan test için başarılı deme. Çalıştırılan komutları ve sonuçlarını raporla.
- Belirsizlikte güvenli ve en küçük kapsamlı çözümü seç; önemli kararları ilgili Markdown belgesine yaz.
- Kullanıcıya son yanıtta değişen dosyaları, test sonuçlarını, 4 ilke raporunu ve kalan işleri maddeler halinde bildir.
