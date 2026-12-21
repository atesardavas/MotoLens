# Okul Şartları — D, E ve F Kanıt Planı

Final Proje Dosyası aşamaları sırayla ve eksiksiz değerlendirir. Bu tablo her şartın hangi fazda ve hangi kanıtla karşılanacağını gösterir. Aşağıdakiler **plandır**; henüz hiçbiri karşılanmadı.

| Şart | Faz | Kanıt |
|---|---|---|
| **D-a** Her faz ayrı sohbette | 00–12 | Her faz için ayrı uygulama ve denetim oturumu. `FAZ-DURUMU.md` tablosu, faz dalı veya commit kimliği |
| **D-b** Fazlar sırayla çalıştırılır, sistem yerelde hatasız açılır | 01'den itibaren her faz, bütünü 10 | `npm run dev` ile açılan ekranın görüntüsü; `lint`, `typecheck` ve `build` çıktıları |
| **D-c** Fonksiyonel testler ve uç durumlar | 03–09 kendi testleri, bütünü 10 | Vitest ve Playwright çıktıları; negatif testler (`docs/TEHDIT_MODELI.md` → Bölüm 2); FAZ-10 test raporu |
| **E** Production build hatasız | 01'den itibaren, son hali 10 ve 11 | `npm run build` çıktısı; Vercel build kaydı |
| **E** `.env` ayarları tamam | 01 (`.env.example`), 03, 07, 11 | Değişken **adlarının** kontrol listesi. Değerler hiçbir belgeye veya ekran görüntüsüne konmaz |
| **E** Migration sorunsuz | 03 (yerel), 11 (üretim) | Boş veritabanında tüm migration'ların hatasız çalıştığını gösteren çıktı |
| **F** SSL aktif | 11 | Canlı adresin `https://` ile açıldığı görüntü ve HSTS başlığı |
| **F** Alan adı yönlendirilmiş | 11 | Canlı adres. `*.vercel.app` yeterli mi? **Açık karar (A-03), hocaya sorulacak** |
| **F** Tüm fonksiyonlarla erişilebilir | 11 | Canlıda kayıttan silmeye kadar smoke testi (temel akış denemesi), mobil ve masaüstü |

## A ve B aşamasındaki eksikler

| Eksik | Aşama | Durum |
|---|---|---|
| README künyesi (kapak bilgileri) | A | Depoda yok. Kapak sayfasındaki bilgilerle birebir aynı olmalı; bilgiyi kullanıcı verecek |
| `PROJE_MAKALESI.md` | B | Depoda yok. Problem tanımı, çözüm mimarisi, hedef kitle ve kazanımlar |

Bu iki eksik FAZ-00'da bilerek yazılmadı. Aşamalar sırayla değerlendirildiği için teslimden önce tamamlanmalıdır; hangi oturumda yapılacağına kullanıcı karar verir.
