# Performans ve UI/UX Kalite Hedefleri

Bu belge, `docs/DORT_TEMEL_ILKE.md` içindeki (ii) Performans ve (iii) UX ilkelerinin ölçüm ayrıntısıdır. Bu hedefler özellikle FAZ-02 ve FAZ-10'da tasarım ve test planı olarak kullanılır. Laboratuvar ölçümü ile gerçek kullanıcı verisi birbirine karıştırılmamalıdır.

## Performans hedefleri

### Core Web Vitals hedefleri

Gerçek kullanıcı verisi oluştuğunda mobil ve masaüstü ayrı değerlendirilerek 75. yüzdelik dilimde şu “iyi” eşikleri hedeflenir:

| Metrik | Hedef | Ne ölçer? |
|---|---:|---|
| LCP | ≤ 2,5 saniye | Ana içeriğin yüklenme hızı |
| INP | ≤ 200 ms | Kullanıcı etkileşimlerine yanıt |
| CLS | ≤ 0,1 | Beklenmeyen görsel kayma |

Bu eşikler Google'ın Core Web Vitals rehberindeki “iyi” değerleridir. Yeni veya düşük trafikli bir projede yeterli saha verisi bulunmayabilir; bu durumda Lighthouse ve tarayıcı performans araçlarıyla laboratuvar ölçümü yapılır, saha verisi varmış gibi raporlanmaz.

### İlk yayın için iç laboratuvar hedefleri

- Temel, AI dışı sayfalarda mobil Lighthouse Performance puanı en az 85 hedeflenir. Bu puan proje içi hedef olup Google'ın Core Web Vitals standardı değildir.
- Mobil testte LCP ≤ 2,5 saniye ve CLS ≤ 0,1 hedeflenir.
- Laboratuvar testlerinde TBT ayrıca raporlanır; TBT, INP ile aynı metrikmiş gibi sunulmaz.
- En az üç ölçüm alınır; kullanılan cihaz profili, ağ profili, sayfa ve ölçüm tarihi rapora yazılır.
- AI analizinin sağlayıcı yanıt süresi sayfa yükleme metriğine karıştırılmaz. Analiz başlatma, bekleme ve tamamlanma süreleri ayrı ölçülür.
- Büyük görseller uygun boyutta sunulur; sayfalama/liste limiti uygulanır; gereksiz istemci JavaScript'i ve bağımlılıklar azaltılır.

### İlk yükleme JS ölçümü (≤ 170 KB, gzip)

Next.js 16, `next build` çıktısından `First Load JS` bilgisini kaldırdı. Bu yüzden değer tarayıcının gerçekten indirdiği dosyalardan ölçülür:

1. `npm run build` ve `npm run start` ile üretim derlemesi açılır (geliştirme sunucusunda ölçülmez).
2. Sayfa, önbellek boşken Lighthouse mobil profiliyle açılır.
3. Lighthouse JSON raporundaki `network-requests` listesinde türü `Script` olan isteklerin `transferSize` değerleri toplanır.
4. Sonuç bayt/1024 ile KB'ye çevrilir. Route, commit, tarih ve araç sürümüyle yazılır.

Hızlı kontrol için Chrome DevTools → Network → JS filtresi, "Disable cache" açıkken aynı toplamı gösterir. Lighthouse sürümünde bu alan yoksa DevTools değeri kullanılır ve bu durum yazılır. Yöntem FAZ-01'de denendi ve çalıştı.

## UI/UX hedefleri

- Mobil öncelikli tasarım; 360 px genişlikte yatay kaydırma olmaması.
- Klavye ile temel navigasyon ve formların kullanılabilmesi; görünür focus göstergesi.
- Form alanlarında görünür etiket, açıklama ve alan bazlı hata mesajı.
- Her veri akışında loading, empty, error, success ve disabled durumları.
- Risk düzeyleri yalnızca renkle anlatılmaz; metin ve/veya ikonla da belirtilir.
- Metin ve arka plan kontrastı, semantik yapı ve klavye erişimi WCAG 2.2 AA doğrultusunda kontrol edilir.
- Fotoğraf yüklemede desteklenen formatlar, dosya boyutu ve gizlilik bilgisi (AI servisine gönderim dahil) kullanıcıya önceden gösterilir.
- AI raporunda bulgu, kanıt fotoğrafı, güven düzeyi ve “fotoğraftan değerlendirilemez” ayrımı açıkça görünür.

## Raporlama şablonu

Her ölçüm raporunda şu bilgiler bulunmalıdır: tarih, commit/sürüm, test edilen route, cihaz profili, ağ profili, kullanılan araç, ham ölçüm sonuçları, bulunan darboğaz ve yapılan düzeltme. Ölçülmeyen bir değer için “başarılı” veya “optimize edildi” yazılmaz.

## Ölçüm kayıtları

### FAZ-01 referans ölçümü — `/` (başlangıç sayfası)

- **Tarih / commit:** 21.12.2026 / `1daaefe`
- **Araç:** Lighthouse 13.9.1, Chromium 159 (headless), Node.js 26.15.1, `next build` + `next start`, yerel sunucu
- **Cihaz profili:** Lighthouse mobil (412×823, 4 kat yavaşlatılmış işlemci)
- **Ağ profili:** Lighthouse "simulate" (150 ms RTT, 1,6 Mbps)

| Ölçüm | Performance | LCP | CLS | TBT | JS (gzip) | Font | Accessibility |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 98 | 0,8 sn | 0 | 170 ms | 158,2 KB | 131,5 KB | 100 |
| 2 | 95 | 0,8 sn | 0 | 250 ms | 158,2 KB | 131,5 KB | 100 |
| 3 | 95 | 0,8 sn | 0 | 260 ms | 158,2 KB | 131,5 KB | 100 |

- Bunlar laboratuvar değerleridir; gerçek kullanıcı verisi yoktur. INP ölçülmedi, TBT onun yerine geçmez.
- JS'in dağılımı: shadcn/ui eklenmeden önce aynı sayfa 147,7 KB idi (`62a83b1`). Fark (yaklaşık 10,5 KB) hata sayfasındaki ortak `Button` ve sınıf birleştirme kodudur; `error.tsx` her sayfayla birlikte iner.
- Bütçeye kalan pay yaklaşık 12 KB'dır → `docs/ACIK_KARARLAR.md` A-29.
- Font dosyaları (`latin` + `latin-ext`, değişken ağırlık) toplam 131,5 KB'dır. Font seçimi kesinleşirken FAZ-02'de yeniden bakılmalıdır.

### FAZ-02 ölçümü — `/`, `/giris`, rapor ekranı

- **Tarih / commit:** 21.12.2026 / Lighthouse `b6e6a7e`; JS toplamı ayrıca `ca253bf` ile yeniden ölçüldü
- **Araç, cihaz ve ağ profili:** FAZ-01 ile aynı (Lighthouse 13.9.1, mobil, 4 kat yavaş işlemci, "simulate" ağ, yerel üretim derlemesi)

| Route | Ölçüm | Performance | LCP | CLS | TBT | JS (gzip) | Font | Accessibility |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `/` | 1 | 97 | 0,77 sn | 0 | 195 ms | 151,0 KB | 77,8 KB | 100 |
| `/` | 2 | 98 | 0,76 sn | 0 | 157 ms | 151,0 KB | 77,8 KB | 100 |
| `/` | 3 | 98 | 0,76 sn | 0 | 173 ms | 151,0 KB | 77,8 KB | 100 |
| `/giris` | 1 | 99 | 0,76 sn | 0 | 121 ms | 156,0 KB | 77,8 KB | 100 |
| `/giris` | 2 | 96 | 0,76 sn | 0 | 210 ms | 156,0 KB | 77,8 KB | 100 |
| `/giris` | 3 | 96 | 0,76 sn | 0 | 230 ms | 156,0 KB | 77,8 KB | 100 |
| `/analizler/ornek-rapor` | 1 | 99 | 0,76 sn | 0 | 127 ms | 151,3 KB | 77,8 KB | 100 |
| `/analizler/ornek-rapor` | 2 | 98 | 0,77 sn | 0 | 165 ms | 151,3 KB | 77,8 KB | 100 |
| `/analizler/ornek-rapor` | 3 | 98 | 0,80 sn | 0 | 165 ms | 151,3 KB | 77,8 KB | 100 |

**Bütün sayfaların JS toplamı** (`ca253bf`; Lighthouse değil, Playwright ile boş önbellekte ağdan): `/` 151,1 · `/panel`, `/analizler`, durum ve rapor 151,5 · `/analizler/yeni` 154,3 · `/profil` 154,5 · 404 sayfası 155,4 · `/giris`, `/kayit` 156,2 KB. Hepsi 170 KB sınırının altında; en dar pay 13,8 KB.

- **Darboğaz ve düzeltme:** İlk sürümde sayfalar 162–166 KB idi. Sınıf birleştirme paketi (`cn`), hata sayfasındaki buton yüzünden her sayfayla iniyordu. Buton onu artık çağırmıyor; yaklaşık 11 KB düştü. Font 131,5 KB'tan 77,8 KB'a indi (Inter yerine Barlow, üç dosya ağırlığı).
- Karanlık tema (K-08) JS toplamını değiştirmedi; CSS 7,8 KB'tan 8,7 KB'a çıktı.
- `global-error.tsx` eklemenin maliyeti yaklaşık 0,1 KB ölçüldü.
- Bunlar laboratuvar değerleridir. INP ölçülmedi. Sayfalarda gerçek fotoğraf ve veritabanı sorgusu yok; FAZ-08 ve FAZ-10'da yeniden ölçülmeli.

### FAZ-04 ölçümü — `/`, `/giris`, `/kayit`

- **Tarih / commit:** 22.12.2026 / `d6fd056`
- **Araç, cihaz ve ağ profili:** FAZ-01 ile aynı (Lighthouse 13.9.1, Chromium 159, mobil, "simulate" ağ, yerel üretim derlemesi ve yerel Supabase)

| Route | Ölçüm | Performance | LCP | CLS | TBT | JS (gzip) | Font | Accessibility |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `/` | 1 | 99 | 0,76 sn | 0 | 147 ms | 150,0 KB | 76,3 KB | 100 |
| `/` | 2 | 98 | 0,76 sn | 0 | 165 ms | 150,0 KB | 76,3 KB | 100 |
| `/` | 3 | 99 | 0,79 sn | 0 | 113 ms | 150,0 KB | 76,3 KB | 100 |
| `/giris` | 1 | 99 | 0,76 sn | 0 | 115 ms | 153,1 KB | 76,3 KB | 100 |
| `/giris` | 2 | 99 | 0,76 sn | 0 | 117 ms | 153,1 KB | 76,3 KB | 100 |
| `/giris` | 3 | 99 | 0,77 sn | 0 | 106 ms | 153,1 KB | 76,3 KB | 100 |
| `/kayit` | 1 | 99 | 0,77 sn | 0 | 145 ms | 153,1 KB | 76,3 KB | 100 |
| `/kayit` | 2 | 99 | 0,76 sn | 0 | 135 ms | 153,1 KB | 76,3 KB | 100 |
| `/kayit` | 3 | 99 | 0,76 sn | 0 | 120 ms | 153,1 KB | 76,3 KB | 100 |

**Oturumlu sayfaların JS toplamı** (Playwright, boş önbellek): `/panel`, `/profil`, rapor 154,8 · `/analizler/yeni` 157,7 KB. En dar pay 12,3 KB (K-20).

- Bütün sayfalar artık her istekte sunucuda üretiliyor (K-19). Yerelde ilk yanıt 13–23 ms sürdü. Yayında ölçülmedi; Vercel ABD'de, Supabase İrlanda'da olduğu için profil sayfası daha yavaş olacaktır (A-20). Bölge sonradan İrlanda yapıldı (K-59).
- INP ölçülmedi.

**Giriş yanıt süresi (T-11 düzeltmesi, `25ab279`):** Yerel üretim derlemesi, durum başına 20 istek, her istek ayrı ağdan; ms.

| Durum | En az | Medyan | p95 | En çok |
|---|---:|---:|---:|---:|
| Kayıtlı, yanlış şifre | 1216 | 1220 | 1250 | 1250 |
| Kayıtsız | 1216 | 1222 | 1227 | 1227 |
| Doğrulanmamış, doğru şifre | 1216 | 1221 | 1235 | 1235 |
| Doğru giriş | 73 | 79 | 84 | 84 |

Düzeltmeden önce denetim, kayıtlı için 79 ms, kayıtsız için 20 ms medyan ölçmüştü.

### FAZ-05 ölçümü — motosiklet sayfaları

- **Tarih / commit:** 22.12.2026 / `affd5dc`
- **Araç, cihaz ve ağ profili:** FAZ-01 ile aynı (Lighthouse 13.9.1, mobil, "simulate" ağ, yerel üretim derlemesi ve yerel Supabase). Test hesabında 20 kayıt vardı.

| Route | Ölçüm | Performance | LCP | CLS | TBT | JS (gzip) | Font | Accessibility |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `/motosikletler` | 1 | 98 | 0,78 sn | 0 | 161 ms | 150,3 KB | 76,3 KB | 100 |
| `/motosikletler` | 2 | 98 | 0,77 sn | 0 | 160 ms | 150,3 KB | 76,3 KB | 100 |
| `/motosikletler` | 3 | 98 | 0,77 sn | 0 | 157 ms | 150,3 KB | 76,3 KB | 100 |
| `/motosikletler/yeni` | 1 | 98 | 0,62 sn | 0 | 170 ms | 154,3 KB | 76,3 KB | 100 |
| `/motosikletler/yeni` | 2 | 99 | 0,62 sn | 0 | 94 ms | 154,3 KB | 76,3 KB | 100 |
| `/motosikletler/yeni` | 3 | 98 | 0,62 sn | 0 | 173 ms | 154,3 KB | 76,3 KB | 100 |
| `/motosikletler/[id]` | 1 | 98 | 0,64 sn | 0 | 163 ms | 152,5 KB | 76,3 KB | 100 |
| `/motosikletler/[id]` | 2 | 97 | 0,79 sn | 0 | 186 ms | 152,5 KB | 76,3 KB | 100 |
| `/motosikletler/[id]` | 3 | 93 | 0,63 sn | 0 | 305 ms | 152,5 KB | 76,3 KB | 100 |

**JS toplamı** (Playwright, boş önbellek): `/panel`, `/motosikletler` 150,3 · `/motosikletler/[id]` 152,5 · `/analizler/yeni` 153,5 · `/giris` 153,9 · motosiklet ekle ve düzenle 154,3 · `/profil` 154,7 KB. En dar pay 15,3 KB.

**Yukarıdaki CLS 0 eksik bir ölçümdü.** Veritabanı hızlı yanıt verdiği için yükleniyor iskeleti çizilmemişti. Denetim, yanıtı geciktirince bütçenin aşıldığını buldu.

### FAZ-05 denetim düzeltmesi — veritabanı yavaşken CLS

- **Tarih / commit:** 22.12.2026 / önce `1d1c4bf`, sonra `a629dde`
- **Yöntem:** Yerel üretim derlemesi, Chromium 159 (headless), motosiklet sorguları yaklaşık 1 sn geciktirildi. Hücre: önce → sonra. Her hücre bir ölçümdür.
- **Neden:** İskeletin boyu içerikten farklıydı; alt bilgi görünür alanda yer değiştiriyordu.
- **Düzeltme:** `<main>` en az bir ekran boyu (`min-h-svh`); alt bilgi hep ilk ekranın altında başlar.

| Route | Kayıt | 360 px | 412 px | 1280 px |
|---|---:|---:|---:|---:|
| `/motosikletler` | 0 | 0,069 → 0 | 0,032 → 0 | 0 → 0 |
| `/motosikletler` | 3 | 0 → 0 | 0,003 → 0 | 0 → 0 |
| `/motosikletler` | 20 | 0,001 → 0 | **0,102** → 0 | **0,144** → 0 |
| `/analizler/yeni` | 0 | 0,089 → 0 | 0,075 → 0 | 0 → 0 |
| `/analizler/yeni` | 3 | **0,147** → 0 | **0,146** → 0 | 0,014 → 0 |
| `/analizler/yeni` | 20 | **0,193** → 0 | **0,237** → 0 | **0,144** → 0 |

Kalıcı kontrol: `tests/e2e/yavas-veritabani.spec.ts` (sınır 0,1). Gecikmeyi `tests/slow-supabase.ts` yapar; yalnızca bu testin kullandığı ayrı sunucuyu etkiler.

### FAZ-05 ikinci denetim ölçümü — düzeltmeden sonra

- **Tarih / commit:** 22.12.2026 / `6038ec5`
- **Araç, cihaz ve ağ profili:** Lighthouse 13.9.1, mobil, "simulate" ağ, yerel üretim derlemesi ve yerel Supabase; hesapta 20 kayıt. Hücrelerde 3 ölçüm sırayla yazılır.

| Route | Performance | LCP (sn) | CLS | TBT (ms) | Accessibility |
|---|---|---|---|---|---|
| `/motosikletler` | 99 · 98 · 98 | 0,78 · 0,77 · 0,77 | 0 · 0 · 0 | 92 · 168 · 175 | 100 · 100 · 100 |
| `/motosikletler/yeni` | 99 · 99 · 99 | 0,63 · 0,69 · 0,62 | 0 · 0 · 0 | 132 · 126 · 111 | 100 · 100 · 100 |
| `/motosikletler/[id]` | 97 · 97 · 97 | 0,66 · 0,62 · 0,66 | 0 · 0 · 0 | 208 · 186 · 181 | 100 · 100 · 100 |
| `/analizler/yeni` | 98 · 97 · 98 | 0,77 · 0,76 · 0,77 | 0 · 0 · 0 | 164 · 187 · 180 | 100 · 100 · 100 |

- JS toplamı düzeltmeden önceki değerlerle aynı; en çok 154,7 KB (`/profil`).
- Motosiklet sorguları yapay olarak 1 sn geciktirilince LCP `/motosikletler` için 3,12 sn, `/analizler/yeni` için 3,17 sn oldu (birer ölçüm; bütçe 2,5 sn). CLS yine 0. Vercel ile Supabase uzak bölgelerde olduğu için LCP, FAZ-11'de yayında ölçülmelidir (A-20). Bölge sonradan İrlanda yapıldı (K-59).

**FAZ-05 için diğer notlar:**

- Liste sayfası bir veritabanı sorgusu yapar ve en çok 20 kayıt gösterir (`motorcycles.test.ts`).
- INP ve yayındaki süre ölçülmedi.

### FAZ-06 ölçümü — fotoğraf ekleme

- **Tarih / commit:** 22.12.2026 / `464339c` üzerine ikon düzeltmesi (sonraki commit). Ardından eklenen erken seçim düzeltmesi birkaç satırdır; ölçüm yinelenmedi.
- **Araç, cihaz ve ağ profili:** FAZ-01 ile aynı (Lighthouse 13.9.1, mobil, "simulate" ağ, yerel üretim derlemesi ve yerel Supabase). Taslakta 6 fotoğraf vardı.

| Route | Ölçüm | Performance | LCP | CLS | TBT | JS (gzip) | Accessibility |
|---|---:|---:|---:|---:|---:|---:|---:|
| `/analizler/[id]` taslak | 1 | 99 | 0,68 sn | 0 | 149 ms | 163,9 KB | 100 |
| `/analizler/[id]` taslak | 2 | 100 | 0,62 sn | 0 | 65 ms | 163,9 KB | 100 |
| `/analizler/[id]` taslak | 3 | 100 | 0,62 sn | 0 | 85 ms | 163,9 KB | 100 |
| `/analizler/yeni` | 1 | 98 | 0,77 sn | 0 | 150 ms | 155,0 KB | 100 |
| `/analizler/yeni` | 2 | 98 | 0,77 sn | 0 | 170 ms | 155,0 KB | 100 |
| `/analizler/yeni` | 3 | 94 | **2,91 sn** | 0 | 134 ms | 155,0 KB | 100 |

- `/analizler/yeni` üçüncü ölçümde LCP bütçesini (2,5 sn) aştı; diğer ikisi 0,77 sn. **Bu bir kerelik değildir.** Denetim (`65f0443`) `faz-06`'da 13 ölçümün 4'ünde, `main`'de 8 ölçümün 3'ünde 2,93–3,07 sn ölçtü. Sorun FAZ-06'dan önce de vardı; nedeni araştırılmadı. Görev FAZ-10 listesindedir.
- En dar JS payı 6,1 KB idi (taslak sayfası); güncel değer aşağıdadır.
- **Yükleme:** 4000×3000, 2,1 MB'lık 6 yapay fotoğraf, ikişer ikişer. İsteğin gönderilmesinden yanıta kadar 489–618 ms (yerel; yayında ağ süresi eklenir).

### FAZ-06 denetim düzeltmesi — taslak sayfası

- **Tarih / commit:** 22.12.2026 / `22a99fd`
- **Araç, cihaz ve ağ profili:** FAZ-01 ile aynı (Lighthouse 13.9.1, mobil, "simulate" ağ, yerel üretim derlemesi ve yerel Supabase). Taslakta 6 fotoğraf vardı.

| Route | Ölçüm | Performance | LCP | CLS | TBT | JS (gzip) | Accessibility |
|---|---:|---:|---:|---:|---:|---:|---:|
| `/analizler/[id]` taslak | 1 | 99 | 0,64 sn | 0 | 102 ms | 164,2 KB | 100 |
| `/analizler/[id]` taslak | 2 | 99 | 0,64 sn | 0 | 137 ms | 164,2 KB | 100 |
| `/analizler/[id]` taslak | 3 | 97 | 0,71 sn | 0 | 193 ms | 164,2 KB | 100 |
| `/analizler/yeni` | 1 | 89 | **3,03 sn** | 0 | 252 ms | 155,0 KB | 100 |

- Düzeltme taslak sayfasına 0,3 KB JS ekledi. **En dar JS payı artık 5,8 KB.**
- `/analizler/yeni` yalnızca JS karşılaştırması için bir kez ölçüldü; LCP bütçesini yine aştı. Bu düzeltme o sayfanın kodunu değiştirmedi (FAZ-10 görevi).

### FAZ-07 ölçümü — analizi başlatma ve durum ekranı

- **Tarih / commit:** 23.12.2026 / `0c7ec85`
- **Araç, cihaz ve ağ profili:** FAZ-01 ile aynı (Lighthouse 13.9.1, mobil, "simulate" ağ, yerel üretim derlemesi ve yerel Supabase). Taslakta 6 fotoğraf vardı.

| Route | Ölçüm | Performance | LCP | CLS | TBT | JS (gzip) | Accessibility |
|---|---:|---:|---:|---:|---:|---:|---:|
| `/analizler/[id]` taslak | 1 | 100 | 0,67 sn | 0 | 82 ms | 166,8 KB | 100 |
| `/analizler/[id]` taslak | 2 | 99 | 0,67 sn | 0 | 105 ms | 166,8 KB | 100 |
| `/analizler/[id]` taslak | 3 | 99 | 0,63 sn | 0 | 105 ms | 166,8 KB | 100 |
| `/analizler/[id]` başarısız | 1 | 98 | 0,68 sn | 0 | 170 ms | 166,8 KB | 100 |
| `/analizler/[id]` başarısız | 2 | 98 | 0,68 sn | 0 | 150 ms | 166,8 KB | 100 |
| `/analizler/[id]` başarısız | 3 | 93 | 0,65 sn | 0 | 312 ms | 166,8 KB | 100 |

- Sayfaya 2,6 KB JS eklendi. **En dar JS payı artık 3,2 KB**; FAZ-08 raporu aynı sayfaya ekleyeceği için dikkat etmelidir.
- **Başlatma yanıtı** (tıklamadan sonraki isteğin yanıtı, 5 ölçüm): 74 · 29 · 25 · 27 · 31 ms; bütçe 1 sn. Yerel sunucu ve sahte sağlayıcı; yayında ağ süresi eklenir.
- Gerçek AI süresi kayıtta `ai_duration_ms` olarak ayrı tutulur.

### FAZ-08 ölçümü — rapor

- **Tarih / commit:** 27.12.2026 / `5894994`
- **Araç, cihaz ve ağ profili:** FAZ-01 ile aynı (Lighthouse 13.9.1, mobil, "simulate" ağ, yerel üretim derlemesi ve yerel Supabase). Raporda 6 bulgu ve 6 fotoğraf vardı; önizleme başına yaklaşık 90 KB yapay görsel.

| Route | Ölçüm | Performance | LCP | CLS | TBT | JS (gzip) | Accessibility |
|---|---:|---:|---:|---:|---:|---:|---:|
| `/analizler/[id]` rapor | 1 | 99 | 0,81 sn | 0 | 130 ms | 167,6 KB | 100 |
| `/analizler/[id]` rapor | 2 | 99 | 0,82 sn | 0 | 100 ms | 167,6 KB | 100 |
| `/analizler/[id]` rapor | 3 | 99 | 0,83 sn | 0 | 114 ms | 167,6 KB | 100 |
| `/analizler/[id]` taslak | 1 | 99 | 0,62 sn | 0 | 129 ms | 167,6 KB | 100 |

- Sayfaya 0,8 KB JS eklendi; büyütme penceresi `next/dynamic` ile ayrı iner. **En dar JS payı artık 2,4 KB.**
- Tam boy fotoğraf (yaklaşık 410 KB) sayfa açılırken inmez; testle denetlenir (`rapor.spec.ts`).

### FAZ-09 ölçümü — geçmiş, panel, rapor, profil

- **Tarih / commit:** 28.12.2026 / geçmiş ve panel `dcd5002`; rapor, profil ve ana sayfa ondan önceki iki düzeltme sırasında (sonraki değişiklik yalnızca küçük resimlerin boyutu ve önceliğidir)
- **Araç, cihaz ve ağ profili:** FAZ-01 ile aynı (Lighthouse 13.9.1, mobil, "simulate" ağ, yerel üretim derlemesi ve yerel Supabase). Hesapta 20 analiz vardı; önizleme başına yaklaşık 50 KB yapay görsel.

| Route | Ölçüm | Performance | LCP | CLS | TBT | JS (gzip) | Accessibility |
|---|---:|---:|---:|---:|---:|---:|---:|
| `/analizler` | 1 | 99 | 0,92 sn | 0 | 128 ms | 160,7 KB | 100 |
| `/analizler` | 2 | 99 | 0,92 sn | 0 | 104 ms | 160,7 KB | 100 |
| `/analizler` | 3 | 91 | **3,39 sn** | 0 | 75 ms | 160,7 KB | 100 |
| `/panel` | 1 | 92 | **3,24 sn** | 0 | 72 ms | 157,2 KB | 100 |
| `/panel` | 2 | 100 | 0,92 sn | 0 | 79 ms | 157,2 KB | 100 |
| `/panel` | 3 | 91 | **3,33 sn** | 0 | 124 ms | 157,2 KB | 100 |
| `/analizler/[id]` rapor | 1 | 99 | 0,85 sn | 0 | 107 ms | 167,8 KB | 100 |
| `/analizler/[id]` rapor | 2 | 99 | 0,80 sn | 0 | 103 ms | 167,8 KB | 100 |
| `/analizler/[id]` rapor | 3 | 100 | 0,77 sn | 0 | 82 ms | 167,8 KB | 100 |
| `/profil` | 1 | 93 | **3,08 sn** | 0 | 149 ms | 155,3 KB | 100 |
| `/profil` | 2 | 100 | 0,77 sn | 0 | 73 ms | 155,3 KB | 100 |
| `/profil` | 3 | 99 | 0,77 sn | 0 | 100 ms | 155,3 KB | 100 |
| `/` | 1–3 | 98 | 0,76 sn | 0 | 150–171 ms | 156,5 KB | 100 |

- **LCP hedefi her ölçümde tutmadı.** Bazı ölçümlerde LCP 3 sn'yi aşıyor; fotoğrafsız `/profil` sayfasında da oldu. `/analizler/yeni` için FAZ-06'da yazılan dalgalanmayla aynı görünüyor; nedeni kanıtlanmadı. FAZ-10'da çözüldü.
- **Darboğaz ve düzeltme 1:** Panel ve geçmiş ilk halinde 171,5 KB'tı (sınır aşıldı). `loading.tsx`, iskelet için liste dosyasını içeri aldığından listenin kodu sayfaya iki kez iniyordu. İskelet ayrı dosyaya taşındı; silme penceresi panele inmiyor.
- **Darboğaz ve düzeltme 2:** Geçmişte LCP üç ölçümde de 3,5–3,7 sn'ydi: en büyük öğe küçük resim sayılıyordu. Küçük resim 64 px oldu ve düşük öncelikle iniyor. Önizleme dosyası 640 px'tir; 20 kayıtta yaklaşık 1 MB iner. Ayrı, daha küçük bir dosya üretmek yeni işlem ister; gerekirse FAZ-10'da değerlendirilir.
- Rapor sayfasına silme düğmesi 0,2 KB ekledi. En dar JS payı 2,2 KB.

### FAZ-10 ölçümü — LCP dalgalanmasının nedeni ve düzeltmesi

- **Tarih / commit:** 28.12.2026 / önce `c894337`, sonra `ca3c628`
- **Araç, cihaz ve ağ profili:** FAZ-01 ile aynı (Lighthouse 13.9.1, mobil, "simulate" ağ, yerel üretim derlemesi ve yerel Supabase). Hesapta 20 motosiklet ve 20 analiz vardı. Bunlar laboratuvar değerleridir; gerçek kullanıcı verisi yoktur, INP ölçülmedi.

**Neden (kanıtlandı):** Bu sayfalarda yükleniyor iskeleti var. Veri, iskelet ekrana çizilmeden gelirse ana içerik ilk boyamada görünür. İskelet önce çizilirse React asıl içeriği yaklaşık 300 ms sonra açar (Next.js içindeki React kodu: `$RT+300-a`). O sırada JavaScript de iner; Lighthouse yavaş ağı hesaplarken onu da ana içeriğin önüne koyar ve sonuç 3 sn'yi aşar. Önceki 40 ölçümün 6'sında ana içerik ilk boyamadan 282–303 ms sonra geldi; hedefi aşanlar tam olarak bu 6 ölçümdü.

**Düzeltme (K-53):** Başlık, açıklama ve veri istemeyen bölümler iskeletle birlikte gönderilir.

Önce (10'ar ölçüm):

| Route | LCP (sn) | 2,5 sn'yi aşan |
|---|---|---:|
| `/panel` | **3,22** · 0,92 · 0,92 · 0,92 · 0,92 · 0,92 · 0,92 · 0,92 · 0,92 · 0,92 | 1/10 |
| `/analizler` | 0,92 · 0,92 · **3,43** · **3,42** · 0,92 · **3,40** · 0,91 · 0,92 · 0,93 · 0,92 | 3/10 |
| `/profil` | 0,77 · 0,76 · 0,76 · 0,77 · **3,06** · 0,76 · 0,76 · 0,77 · **3,07** · 0,76 | 2/10 |
| `/analizler/yeni` | 0,77 · 0,76 · 0,77 · 0,76 · 0,77 · 0,79 · 0,76 · 0,76 · 0,76 · 0,77 | 0/10 |

Sonra (10'ar ölçüm):

| Route | LCP (sn) | 2,5 sn'yi aşan |
|---|---|---:|
| `/panel` | 0,92 · 0,92 · 0,92 · 0,92 · 0,91 · 0,91 · 0,91 · 0,92 · 0,91 · 0,91 | 0/10 |
| `/analizler` | 0,91 · 0,92 · 0,92 · 0,92 · 0,92 · 0,91 · 0,91 · 0,91 · 0,91 · 0,91 | 0/10 |
| `/profil` | 0,76 · 0,76 · 0,76 · 0,77 · 0,76 · 0,76 · 0,77 · 0,76 · 0,76 · 0,76 | 0/10 |
| `/analizler/yeni` | 0,76 · 0,76 · 0,77 · 0,76 · 0,76 · 0,77 · 0,76 · 0,78 · 0,78 · 0,77 | 0/10 |

Aynı 40 ölçümün diğer değerleri (en az – en çok):

| Route | Performance | CLS | TBT (ms) | JS (KB) | Accessibility |
|---|---|---|---|---:|---:|
| `/panel` | 100–100 | 0 | 60–82 | 157,2 | 100 |
| `/analizler` | 99–100 | 0 | 53–99 | 160,7 | 100 |
| `/profil` | 100–100 | 0 | 59–68 | 155,3 | 100 |
| `/analizler/yeni` | 99–100 | 0 | 45–102 | 155,1 | 100 |

`/analizler/yeni` önceki ölçümde bu kez hiç aşmadı; FAZ-06'da 13 ölçümün 4'ünde aşmıştı. Bu yüzden iskeletin **her seferinde** çizildiği durum da denendi: veritabanı yanıtı 1 sn geciktirilince (düzeltmenin ilk haliyle, birer ölçüm) LCP `/panel` ve `/analizler` 0,92, `/profil` ve `/analizler/yeni` 0,76, `/motosikletler` 0,77 sn. FAZ-05'te aynı gecikmeyle 3,12 ve 3,17 sn'ydi. Kalıcı test: `tests/e2e/yavas-veritabani.spec.ts` (360, 412 ve 1280 px; 1, 3 ve 20 kayıt; `/profil` dahil değil). Kaydı olmayan hesapta en büyük metin boş durum mesajıdır ve veritabanını bekler; orada LCP veritabanının hızına bağlıdır.

**Diğer sayfalar, mobil** (3'er ölçüm):

| Route | Performance | LCP (sn) | CLS | TBT (ms) | JS (KB) | Accessibility |
|---|---|---|---|---|---:|---|
| `/motosikletler` | 99 · 99 · 99 | 0,76 · 0,76 · 0,76 | 0 | 125 · 127 · 123 | 150,9 | 100 · 100 · 100 |
| `/analizler/[id]` rapor | 100 · 100 · 100 | 0,78 · 0,84 · 0,79 | 0 | 66 · 50 · 68 | 167,8 | 100 · 100 · 100 |
| `/motosikletler/yeni` | 100 · 99 · 100 | 0,77 · 0,65 · 0,66 | 0 | 64 · 124 · 65 | 154,8 | 100 · 100 · 100 |
| `/` | 99 · 99 · 99 | 0,76 · 0,76 · 0,76 | 0 | 114 · 115 · 122 | 156,5 | 100 · 100 · 100 |
| `/giris` | 99 · 99 · 100 | 0,76 · 0,76 · 0,76 | 0 | 122 · 104 · 88 | 154,4 | 100 · 100 · 100 |
| `/kayit` | 99 · 99 · 99 | 0,76 · 0,75 · 0,76 | 0 | 121 · 112 · 108 | 154,4 | 100 · 100 · 100 |

**Masaüstü** (Lighthouse masaüstü profili: 1350×940, 40 ms RTT, 10 Mbps, işlemci yavaşlatması yok; 3'er ölçüm):

| Route | Performance | LCP (sn) | CLS | TBT (ms) | JS (KB) | Accessibility |
|---|---|---|---|---|---:|---|
| `/panel` | 100 · 100 · 100 | 0,25 · 0,25 · 0,25 | 0 | 0 · 0 · 0 | 157,2 | 100 · 100 · 100 |
| `/analizler` | 100 · 100 · 100 | 0,25 · 0,25 · 0,25 | 0 | 0 · 3 · 2 | 160,7 | 100 · 100 · 100 |
| `/profil` | 100 · 100 · 100 | 0,21 · 0,21 · 0,21 | 0 | 0 · 0 · 0 | 155,3 | 100 · 100 · 100 |
| `/analizler/yeni` | 100 · 100 · 100 | 0,21 · 0,21 · 0,21 | 0 | 0 · 0 · 0 | 155,1 | 100 · 100 · 100 |
| `/analizler/[id]` rapor | 100 · 100 · 100 | 0,21 · 0,21 · 0,21 | 0 | 0 · 0 · 0 | 167,8 | 100 · 100 · 100 |

**"devtools" yavaşlatması, mobil** (ağ ve işlemci hesaplanmaz, gerçekten yavaşlatılır; 3'er ölçüm):

| Route | Performance | LCP (sn) | CLS | TBT (ms) | JS (KB) | Accessibility |
|---|---|---|---|---|---:|---|
| `/panel` | 98 · 98 · 97 | 1,61 · 1,58 · 1,62 | 0 | 146 · 145 · 152 | 157,2 | 100 · 100 · 100 |
| `/analizler` | 97 · 97 · 98 | 1,62 · 1,61 · 1,63 | 0 | 155 · 153 · 149 | 160,7 | 100 · 100 · 100 |
| `/profil` | 98 · 94 · 95 | 1,60 · 2,21 · 2,20 | 0 | 146 · 151 · 152 | 155,3 | 100 · 100 · 100 |
| `/analizler/yeni` | 97 · 95 · 97 | 1,59 · 2,23 · 1,59 | 0 | 174 · 143 · 155 | 155,1 | 100 · 100 · 100 |

- **JS:** en çok 167,8 KB (rapor sayfası); pay 2,2 KB. Bu fazda bir ara 175,2 KB'a çıktı ve düzeltildi (`docs/TEST_RAPORU.md` Bölüm 4). Sınır artık testlidir: `tests/e2e/js-butcesi.spec.ts`.
- **AI süresi ayrıdır:** gerçek Gemini ile 2,3–3,2 sn (`docs/AI_DENEME_SONUCU.md`); sayfa hızına karıştırılmadı. Bu fazda gerçek AI çağrısı yapılmadı.
- **Bilinen, yapılmayan:** geçmişteki 64 px küçük resimler 640 px'lik önizleme dosyasını indirir (20 kayıtta yaklaşık 1 MB). Düşük önceliklidir, LCP'yi etkilemiyor. Yayındaki hız FAZ-11'de ölçülecek.

### Gerçek Gemini denemesi — motosiklet fotoğrafı olmadan

- **Tarih:** 27.12.2026. Tek düz renkli yapay görsel, ücretsiz katman, geliştirme ortamından; model başına bir ölçüm. Motosiklet fotoğraflarıyla sonuç: `docs/AI_DENEME_SONUCU.md` (2,3–3,2 sn).

| Model | Süre | Token (giriş / çıkış) | Sonuç |
|---|---:|---:|---|
| `gemini-3.5-flash` | 24,5 sn | 1.799 / 966 | Şemadan geçti; "motosiklet görünmüyor" dedi |
| `gemini-3.5-flash-lite` | 1,5 sn | 1.799 / 155 | Aynı |
| `gemini-3.1-flash-lite` | 2,1 sn | 1.799 / 233 | Aynı |
| `gemini-3.8-flash` | 1,7 sn | – | Hata; önceki üç istek de 60–90 sn'de yanıtsız kaldı |
