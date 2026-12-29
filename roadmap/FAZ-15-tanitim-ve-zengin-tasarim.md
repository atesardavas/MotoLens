# FAZ-15 — Tanıtım içeriği ve zengin tasarım

**Durum:** Sürüyor (ana sayfa hazır, kullanıcı onayı bekleniyor)  
**Ön koşul:** FAZ-13, FAZ-14 (tamamlandı)  
**Kapsam:** Yalnızca bu faz. Kararlar: K-67.

## Amaç
Kullanıcı siteyi boş ve düz buldu (29.12.2026): "siteyi tanıtan, insanların biraz inceleyeceği alan sıfır". Ziyaretçi hesap açmadan önce uygulamayı tanıyabilsin, örnek raporu gezebilsin ve işine yarayan bilgi bulsun.

## Yapılacaklar

### Menü ve tema
- [ ] Tema düğmesi: açık / karanlık. Seçim hatırlanır; seçim yoksa cihazın ayarı geçerlidir.
- [ ] Üç çizgi menü: oturumsuz sayfalarda ve uygulamanın içinde. Tanıtım sayfaları, tema düğmesi ve hesap bağlantıları içinde durur. Geniş ekranda oturumsuz menünün ana bağlantıları açıkta görünür.
- [ ] Uygulamadaki telefon alt menüsü (4 sekme) olduğu gibi kalır.

### Ana sayfa
- [x] Bugünkü sahne, örnek bulgu ve üç adım zenginleştirilir.
- [x] Yeni bölümler: neler yapabilirsin (analiz, karşılaştırma, geçmiş, kontrol listesi); risk etiketlerinin anlamı; Motolens neyi yapar, neyi yapmaz; fotoğraflarına ne olur; sık sorulan sorular; sonda hesap açma çağrısı.

### Yeni sayfalar (hesap gerekmez)
- [ ] `/ornek-rapor`: uydurma veriyle baştan sona bir rapor. Örnek olduğu açıkça yazar; fotoğraf yerine Motolens'in kendi çizimi kullanılır.
- [ ] `/rehber`: ikinci el motosiklet alma rehberi. Hangi açılardan fotoğraf istenir, satıcıya ne sorulur, yerinde ve deneme sürüşünde neye bakılır, evrakta ne kontrol edilir.
- [ ] `/hakkinda`: proje nedir, nasıl çalışır, hangi teknolojiler kullanıldı, sınırları nedir. Okul ödevi olduğu yazar.
- [ ] Alt bilgi (footer): bütün tanıtım sayfalarına bağlantılar.

### Tasarım
- [ ] "Far ışığı" yönü (K-62) korunur ve zenginleştirilir: bölümler arasında zemin değişimi, yeni çizimler, farklı bölüm düzenleri. Aynı kart ızgarası bütün bölümlerde yinelenmez.
- [ ] Panel, motosiklet listesi ve boş durumlar da gözden geçirilir; ilk kez giren kullanıcıya yol gösteren içerik eklenir.

## Kabul kriterleri
- [ ] Tema seçimi sayfa yenilenince ve başka sayfaya geçince korunur; açılışta yanlış tema bir an bile görünmez.
- [ ] Üç çizgi menü klavyeyle açılır, Esc ile kapanır, focus açan düğmeye döner.
- [ ] Ziyaretçi hesap açmadan örnek rapora, rehbere ve hakkında sayfasına ulaşır.
- [ ] Uydurma kullanıcı yorumu, sayı, puan veya marka yoktur; örnek veri örnek olarak yazılır.
- [ ] Rehberdeki resmî işlem bilgileri (devir, muayene, borç sorgusu) resmî kaynakla doğrulanır; doğrulanamayan yazılmaz.
- [ ] Hiçbir metin, AI'ın kesin hüküm verdiği veya ekspertiz yerine geçtiği izlenimini vermez.
- [ ] Kullanıcı yeni ana sayfayı yayından önce ekran görüntüsünden görür ve onaylar.

## 4 Temel İlke Kontrolü (bu faza özel)

### (i) Güvenlik
- [ ] CSP gevşetilmez; satır içi script eklenmez. Tema çerezi yalnızca `acik` veya `karanlik` değerini kabul eder, başka değer yok sayılır (negatif test).
- [ ] `/gizlilik` sayfasındaki çerez cümlesine tema tercihi eklenir.

### (ii) Performans ve Hız
- [ ] Her yeni sayfa JS bütçe testinde (≤ 170 KB). CLS ≤ 0,1, mobil LCP ≤ 2,5 sn; ana sayfa 3 kez ölçülür.
- [ ] Yeni paket ve dışarıdan görsel yok; çizimler SVG'dir.

### (iii) Kullanıcı Deneyimi (UX)
- [ ] 360 px'te taşma yok, dokunma alanları ≥ 44 px, tek `h1`, tek birincil düğme.
- [ ] Sık sorulan sorular JavaScript olmadan da açılır (`<details>`).

### (iv) Front-End Tasarım Kalitesi
- [ ] **Ana odak.** Renkler tokenlardan gelir; kontrast testi iki temada geçer; yeni ekranların 360 / 768 / 1280 px ve karanlık görüntüleri alınır.

## Kapsam dışı
- Blog, yorum, iletişim formu, bülten, çoklu dil, veritabanı değişikliği.

## Teknik notlar (29.12.2026'da koddan okundu, denenmedi)
- Bütün sayfalar zaten istek anında üretilir (`connection()`, K-19). Tema çerezi `src/app/layout.tsx` içinde okunup `<html data-theme>` yazılırsa ek script gerekmez ve yanlış tema parlamaz.
- `globals.css` karanlık renkleri `@media (prefers-color-scheme: dark)` içinde tutar. `data-theme` için aynı değerlerin iki kez yazılmaması gerekir. `color-scheme` de seçime uymalıdır.
- `tests/unit/design-tokens.test.ts` dosyayı bu `@media` satırından bölerek okur; yapı değişirse test de uyarlanır, denetlediği çiftler azaltılmaz.
- `themeColor` (telefonun durum çubuğu) iki layout dosyasında cihaz ayarına bağlıdır; seçime de uymalıdır.
- `finding-row.tsx`, `RiskMeanings`, `Alert` ve `motorcycle-drawing.tsx` örnek rapor için yeniden kullanılabilir. `ReportScreen` fotoğraf adresi beklediği için olduğu gibi uymayabilir.
- `src/mocks/data.ts` başındaki "yalnızca ana sayfada kullanılır" notu güncellenir.
- `hareket.spec.ts` ana sayfada tek "Hesap oluştur" bağlantısı bekler. `ekranlar.spec.ts`, `js-butcesi.spec.ts`, `home-page.test.tsx` ve görüntü testine yeni sayfalar eklenir.

## Ara kayıt — ana sayfa (29.12.2026)
- Üretim derlemesi, Pixel 7 profili, 4 kat yavaş işlemci, 1,6 Mbit/sn, 3 ölçüm: LCP 1196 / 1028 / 1080 ms; CLS 0,068 / 0,065 / 0,066; JS 156,5 KB.
- 360 / 768 / 1280 px: taşma 0, tek `h1`, 44 px altı hedef yok, tarayıcı hatası yok; en uzun hareket 2,7 sn. Sorular JavaScript kapalıyken açılıyor.
- lint, typecheck, build ve 290 birim testi geçti. E2E ve görüntü testleri yerel Supabase istediği için çalıştırılmadı.
- `/ornek-rapor`, `/rehber` ve `/hakkinda` bağlantıları, sayfalar yapılınca ana sayfaya eklenecek.

## Açık riskler
- Teslim 5 Ocak 2027. Yetişmezse sıra: menü ve tema, ana sayfa, örnek rapor, rehber, hakkında, uygulama içi ekranlar.

## Faz sonu notu
- Tamamlanma tarihi:
