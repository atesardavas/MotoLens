# Okul Şartları — D, E ve F Kanıt Planı

Final Proje Dosyası aşamaları sırayla ve eksiksiz değerlendirir. Bu tablo her şartın hangi fazda ve hangi kanıtla karşılanacağını gösterir. Kanıt sütunu nereye bakılacağını söyler (29.12.2026: F için site HTTPS ile yayında, analiz, taslak silme ve çıkışı kullanıcı canlıda denedi; yeni kayıt, motosiklet ve hesap silme canlıda denenmedi).

| Şart | Faz | Kanıt |
|---|---|---|
| **D-a** Her faz ayrı sohbette | 00–12 | Her faz için ayrı uygulama ve denetim oturumu. `FAZ-DURUMU.md` tablosu, faz dalı veya commit kimliği |
| **D-b** Fazlar sırayla çalıştırılır, sistem yerelde hatasız açılır | 01'den itibaren her faz, bütünü 10 | `npm run dev` ile açılan ekranın görüntüsü: `docs/kanit/yerel-npm-run-dev.png` (29.12.2026); `lint`, `typecheck` ve `build` çıktıları |
| **D-c** Fonksiyonel testler ve uç durumlar | 03–09 kendi testleri, bütünü 10 | Vitest ve Playwright çıktıları; negatif testler (`docs/TEHDIT_MODELI.md` → Bölüm 2); FAZ-10 test raporu: `docs/TEST_RAPORU.md` (28.12.2026) |
| **E** Production build hatasız | 01'den itibaren, son hali 10 ve 11 | `npm run build` çıktısı; Vercel build kaydı |
| **E** `.env` ayarları tamam | 01 (`.env.example`), 03, 07, 11 | Değişken **adlarının** kontrol listesi. Değerler hiçbir belgeye veya ekran görüntüsüne konmaz |
| **E** Migration sorunsuz | 03 (yerel), 11 (üretim) | Boş veritabanında tüm migration'ların hatasız çalıştığını gösteren çıktı |
| **F** SSL aktif | 11 | Canlı adresin `https://` ile açıldığı görüntü ve HSTS başlığı |
| **F** Alan adı yönlendirilmiş | 11 | Canlı adres. `*.vercel.app` yeterli mi? Hocaya sorulmadı; kullanıcı bu adresle devam etmeye karar verdi (K-60) |
| **F** Tüm fonksiyonlarla erişilebilir | 11 | Canlıda kayıttan silmeye kadar smoke testi (temel akış denemesi), mobil ve masaüstü |

## A ve B aşamasındaki belgeler

| Belge | Aşama | Durum |
|---|---|---|
| README künyesi (kapak bilgileri) | A | Yazıldı. Ad soyad, öğrenci numarası / program ve ders bilgisi herkese açık depoya yazılmadı; kullanıcı basılı kapağı elle doldurup teslim edecek. Öteki alanlar kapakla birebir aynı olmalı |
| `PROJE_MAKALESI.md` | B | main'e eklendi (PR 1: https://github.com/atesardavas/motolens/pull/1). FAZ-00 denetim düzeltmesinde kararlarla uyumlu hale getirildi |

Aşamalar sırayla değerlendirildiği için README künyesi teslimden (5 Ocak 2027) önce tamamlanmalıdır; hangi oturumda yapılacağına kullanıcı karar verir.
