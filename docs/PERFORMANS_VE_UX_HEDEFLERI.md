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

Hızlı kontrol için Chrome DevTools → Network → JS filtresi, "Disable cache" açıkken aynı toplamı gösterir. Lighthouse sürümünde bu alan yoksa DevTools değeri kullanılır ve bu durum yazılır. Yöntem FAZ-01'de ilk kez denenecektir.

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
