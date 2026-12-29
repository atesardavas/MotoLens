# Motolens — 4 Temel İlke

Bu belge Motolens'in bütün fazlarında öncelikli olan dört ilkeyi tanımlar. AI kural dosyaları (`CLAUDE.md` ve `.claude/rules/`), faz dosyaları ve denetim promptları bu belgeye dayanır.

| # | İlke | Ana kural dosyası | Ölçüm / kanıt |
|---|---|---|---|
| (i) | **Güvenlik** | `.claude/rules/01-security.md` | Negatif testler, RLS çapraz erişim testi, sır taraması, güvenlik başlıkları |
| (ii) | **Performans ve Hız** | `.claude/rules/06-performance.md` | Lighthouse, Web Vitals, JS bütçesi, sorgu sayısı |
| (iii) | **Kullanıcı Deneyimi (UX)** | `.claude/rules/03-ux-accessibility.md` | Durum ekranları, klavye testi, 360 px testi, WCAG 2.2 AA |
| (iv) | **Front-End Tasarım Kalitesi** | `.claude/rules/07-frontend-design-quality.md` | Token kullanımı, ekran görüntüsü testleri, tasarım kontrol listesi |

---

## 1. Öncelik sırası ve çatışma kuralı

İlkeler birbiriyle çatışırsa sıra şöyledir: **Güvenlik → Performans → UX → Tasarım**.

- **Güvenlikten asla ödün verilmez.** Örnek: Fotoğrafı daha hızlı göstermek için bucket public yapılmaz; kısa ömürlü signed URL kullanılır ve hız başka yolla (küçük önizleme, cache'siz ama küçük dosya) sağlanır.
- **Performans ile UX çatışırsa** kullanıcının algıladığı hız seçilir: iskelet ekran, iyimser arayüz (optimistic UI), ilerleme çubuğu. Ölçülmeden “daha hızlı” denmez.
- **UX ile tasarım çatışırsa** kullanılabilirlik kazanır. Göz alıcı ama okunmayan, düşük kontrastlı ya da küçük dokunma alanlı tasarım kabul edilmez.
- Çatışma ve seçilen çözüm ilgili faz dosyasının **Faz sonu notu** bölümüne yazılır.

Sıra bir ilkenin “daha az önemli” olduğu anlamına gelmez. Bir fazın kapanması için **dört ilkenin de** o faza ait kontrolleri geçmesi gerekir.

---

## 2. (i) Güvenlik

**Hedef:** Kullanıcı yalnızca kendi verisini görür ve değiştirir. Sırlar istemciye hiç ulaşmaz. AI çıktısı ve dosyalar güvenilmeyen girdi kabul edilir.

### Zorunlu ilkeler
1. **Kimlik ve sahiplik:** Her server action/route handler bir genel API uç noktası (public endpoint) gibi ele alınır. Her istekte oturum, Zod doğrulaması ve kayıt sahipliği kontrol edilir. Arayüzde butonu gizlemek yetkilendirme sayılmaz.
2. **Derinlemesine savunma:** Okumada sahiplik hem servis katmanında hem Supabase RLS politikalarında kontrol edilir. `analyses`, `analysis_images` ve Storage **yazımında** (ekleme, güncelleme, silme) sunucu secret anahtar kullanır ve **RLS atlanır**; bu yolda RLS ikinci katman değildir. Koruma şunlardan gelir: serviste sahiplik kontrolü, tablolar için bileşik foreign key ve her yazma işlemi için zorunlu negatif test (K-01). `motorcycles` (ekleme, güncelleme, silme) ve `profiles` (güncelleme) yazımı ise kullanıcı oturumuyla ve RLS altında yapılır; burada RLS ikinci katman olarak kalır.
3. **Sırlar:** Supabase secret anahtarı, AI API anahtarı ve benzerleri yalnızca server-only modüllerdedir. `NEXT_PUBLIC_` ön eki taşımaz, commit edilmez, loglanmaz.
4. **Dosya güvenliği:** Adet ≤ 6, sunucuya gelen dosya ≤ 4 MB (kullanıcının seçtiği kaynak ≤ 8 MB, tarayıcıda küçültülür), MIME türü ve dosya imzası (magic bytes) kontrol edilir. Görsel yeniden kodlanır (re-encode). **EXIF/GPS konum verisi silinir.** Dosya adı UUID olur. Bucket private, signed URL süresi ≤ 10 dakikadır.
5. **AI güvenliği:** Fotoğraftaki yazılar dahil hiçbir içerik sistem talimatını değiştiremez (prompt injection). Çıktı Zod ile doğrulanır, HTML olarak render edilmez. Analiz kullanıcı başına sınırlıdır (rate limit ve maliyet sınırı).
6. **Web güvenliği:** CSP, HSTS, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy` ve `frame-ancestors 'none'` başlıkları kullanılır. Giriş sonrası yönlendirmede açık yönlendirme (open redirect) engellenir. Hata mesajları bir e-postanın kayıtlı olup olmadığını ele vermez.
7. **Bağımlılıklar:** Lock dosyası commit edilir. `npm audit` çalıştırılır. Next.js'in aylık güvenlik sürümleri takip edilir.
8. **Gizlilik (KVKK):** Gereğinden fazla veri toplanmaz. Kullanıcı verisini silebilir; silme işlemi DB ve Storage tarafında birlikte yapılır. Loglara kişisel veri yazılmaz.

### Kanıt
- Her güvenlik değişikliği için en az bir **negatif test** (yetkisiz kullanıcı, başka kullanıcının ID'si, sahte MIME türü vb.)
- İki test kullanıcısıyla **çapraz erişim testi** (RLS + Storage)
- İstemci paketinde sır taraması (`grep` / build çıktısı kontrolü)
- Güvenlik başlıklarının yanıt üzerinde doğrulanması (FAZ-10/11)

---

## 3. (ii) Performans ve Hız

**Hedef:** Uygulama orta seviye bir Android telefonda ve 4G bağlantıda hızlı açılır. AI beklemesi arayüzü kilitlemez.

### Ölçülebilir bütçeler

| Metrik | Hedef | Nerede ölçülür |
|---|---:|---|
| LCP (mobil) | ≤ 2,5 sn | Lighthouse mobil profili, 3 ölçümün ortancası |
| INP | ≤ 200 ms | Saha verisi varsa; yoksa TBT ayrıca raporlanır |
| CLS | ≤ 0,1 | Lighthouse |
| Lighthouse Performance (AI dışı sayfalar, mobil) | ≥ 85 | Proje içi hedef |
| Route başına ilk yükleme JS (gzip) | ≤ 170 KB | Üretim derlemesinde ağdan inen JS toplamı (yöntem: `docs/PERFORMANS_VE_UX_HEDEFLERI.md`); aşılırsa gerekçe yazılır |
| Liste sayfası DB sorgusu | ≤ 3 sorgu, en fazla 20 kayıt | Kod incelemesi / log |
| Yüklemeden önce görsel boyutu | Uzun kenar ≤ 2048 px | İstemci tarafında zorunlu küçültme + sunucu doğrulaması (≤ 4 MB) |
| Analiz başlatma yanıtı | ≤ 1 sn (AI süresi hariç) | Sunucu zamanlaması |

### Zorunlu ilkeler
1. Varsayılan olarak **sunucu bileşeni** kullanılır; `use client` yalnızca etkileşim gereken en küçük bileşende yer alır.
2. **Şelale (waterfall) sorgu** yazılmaz: Bağımsız veriler `Promise.all` ile paralel çekilir. Sadece gerekli sütunlar seçilir. Sık filtrelenen sütunlarda indeks bulunur.
3. Görseller `next/image` ile, doğru `sizes` değeriyle sunulur. LCP görseline `preload` verilir, diğerleri lazy yüklenir. Özel kullanıcı fotoğrafları `unoptimized` ve sunucuda üretilen küçük önizlemeyle gösterilir. Fontlar `next/font` ile yüklenir.
4. Ağır bileşenler (rapor görseli büyütme vb.) `dynamic import` ile bölünür. Üçüncü taraf script eklenmez.
5. **AI uzun işlemi:** Durum `draft → pending → processing → completed/failed` olarak tutulur. İstemci akıllı aralıkla (artan bekleme, en fazla ~10 sn) durum sorgular. Sağlayıcı çağrısında timeout ve maliyet sınırı vardır.
6. **Cache:** Yalnızca kullanıcıya özel olmayan veriler cache'lenir. Kullanıcı verisi public cache'e düşmez (güvenlik önce gelir).
7. Ölçülmeden “optimize edildi” yazılmaz. Her ölçümde tarih, commit, cihaz ve ağ profili kaydedilir.

---

## 4. (iii) Kullanıcı Deneyimi (UX)

**Hedef:** İlk kez motosiklet alacak, teknik bilgisi az bir kullanıcı akışı yardım almadan tamamlayabilir ve rapordaki belirsizliği doğru anlar.

### Zorunlu ilkeler
1. **Beş durum kuralı:** Her veri ekranında *yükleniyor, boş, hata, başarılı, devre dışı* durumları tasarlanır.
2. **Hata mesajı formülü:** *Ne oldu + neden + ne yapabilirsin.* Örnek: “Fotoğraf yüklenemedi. Dosya 8 MB'tan büyük. Daha küçük bir fotoğraf seçin.” Teknik ayrıntı gösterilmez.
3. **Formlar:** Etiketler görünür, alan bazında hata gösterilir, hata durumunda girilen veri korunur. Doğru klavye tipi kullanılır (`inputmode="numeric"` km/fiyat için). Sayılar `tr-TR` biçimiyle gösterilir (12.500 km, 185.000 ₺).
4. **Mobil ve dokunma:** 360 px genişlikte yatay kaydırma olmaz. Dokunma hedefleri ≥ 44×44 px'tir. Fotoğraf seçimi kamera ve galeriyle çalışır.
5. **Erişilebilirlik (WCAG 2.2 AA):** Klavyeyle tam kullanım sağlanır. Focus göstergesi görünürdür. Durum değişiklikleri `aria-live` ile duyurulur. Kontrast metin için ≥ 4.5:1'dir. Risk bilgisi yalnızca renkle değil, metin ve ikonla da verilir.
6. **AI bekleme deneyimi:** Tahmini süre ve adımlar gösterilir. Kullanıcı sayfadan ayrılabilir; analiz sürer ve geçmişte görünür. Hata durumunda “Tekrar dene” sunulur.
7. **Dürüst rapor:** “Ekspertiz değildir” uyarısı gizlenmez. Önem ve güven seviyesi ayrı kavramlar olarak gösterilir. “Fotoğraftan değerlendirilemez” bölümü her raporda görünür.
8. **Yıkıcı işlemler:** Silme işleminde ne silineceği açıkça yazılır ve onay istenir. Karanlık örüntü (dark pattern) kullanılmaz.

---

## 5. (iv) Front-End Tasarım Kalitesi

**Hedef:** Motolens özgün, tutarlı ve güven veren bir görünüme sahip olur. Ekranlar rastgele değil, aynı sistemden üretilmiş gibi görünür. AutoLens'in görsel kimliği kopyalanmaz.

### Tasarım sistemi kuralları
1. **Yalnızca token kullanılır:** Renk, yazı boyutu, boşluk, radius ve gölge Tailwind v4 `@theme` tokenlarından gelir. Bileşenlerde rastgele hex rengi (`#3a7bd5`) veya keyfi değer (`mt-[13px]`) kullanılmaz. Zorunlu istisna yorum satırıyla gerekçelendirilir.
2. **Renk:** Bir ana (primary) renk, nötr gri skalası ve anlamsal renkler kullanılır: `success`, `warning`, `danger`, `info` ve risk seviyeleri (`risk-low`, `risk-medium`, `risk-high`, `risk-unknown`). Renkler açık/koyu temaya hazır CSS değişkenleri olarak tanımlanır.
3. **Tipografi:** En fazla 2 font ailesi kullanılır, `next/font` ile yüklenir ve **Türkçe karakterleri (ç, ğ, ı, İ, ö, ş, ü) tam destekler.** 5–6 basamaklı tip ölçeği vardır. Gövde metni mobilde ≥ 16 px, satır yüksekliği 1.5 civarıdır. `<html lang="tr">` tanımlıdır (büyük harf dönüşümünde “i → İ” doğru çalışsın diye).
4. **Boşluk ve ızgara:** 4 px tabanlı boşluk ölçeği kullanılır. İçerik genişliği sınırlıdır (okunabilir satır uzunluğu ≈ 60–75 karakter).
5. **Görsel hiyerarşi:** Her ekranda tek bir ana eylem (birincil buton) bulunur. Başlık hiyerarşisi (`h1 → h2 → h3`) atlanmaz. İlgili öğeler gruplanır, aralar tutarlı bırakılır.
6. **Bileşen tutarlılığı:** Buton, input, kart, rozet (badge) ve uyarı bileşenlerinin tek kaynağı `src/components/ui` klasörüdür. Varyantlar sınırlıdır (ör. buton: `primary`, `secondary`, `ghost`, `destructive`). Aynı iş için ikinci bir bileşen yazılmaz.
7. **İkon ve görsel dil:** Tek ikon seti (lucide) kullanılır. İkon boyutları tutarlıdır. Boş durum ekranlarında stok fotoğraf yerine sade ikon ve kısa yönlendirici metin bulunur.
8. **Hareket (animasyon):** Dokunuşa yanıt veren geçişler 150–250 ms sürer. Sahne hareketleri (motosikletin gelişi, ışığın geçişi, sayfa girişi) bir kez oynar, en geç 5 saniyede biter ve metni gizlemez (K-62). `prefers-reduced-motion` tercihine uyulur. Sürekli tekrar eden hareket yoktur.
9. **Duyarlı (responsive) düzen:** 360, 768 ve 1280 px kırılımlarında düzen bilinçli olarak tasarlanır; masaüstü yalnızca büyütülmüş mobil görünüm olmaz.
10. **Özgünlük:** Logo, renk paleti, metinler ve düzen Motolens'e özgüdür. Referans sitelerden ekran görüntüsü, ikon veya metin kopyalanmaz.

### Kanıt
- `docs/UI_UX_NOTES.md`: token tablosu, tip ölçeği, bileşen varyantları
- Ana ekranların 360 / 768 / 1280 px **Playwright ekran görüntüleri** (FAZ-02'den itibaren her UI fazında güncellenir)
- `grep` ile keyfi hex ve `[...px]` kullanımı kontrolü
- Bu belgedeki tasarım kontrol listesinin faz denetiminde işaretlenmesi

---

## 6. Faz × İlke matrisi

● = fazın ana odağı · ○ = kontrol edilir · – = yalnızca genel kurallar

| Faz | Güvenlik | Performans | UX | Tasarım |
|---|:-:|:-:|:-:|:-:|
| 00 Analiz ve mimari | ● tehdit modeli | ○ bütçeler | ○ akışlar | ○ ekran listesi |
| 01 Kurulum | ● başlıklar, env | ● sürümler, bundle | – | ○ font/lang |
| 02 UI/UX tasarım sistemi | – | ○ font, CLS | ● | ● |
| 03 Veritabanı ve güvenlik | ● RLS | ● indeks | – | – |
| 04 Kimlik doğrulama | ● | ○ | ● formlar | ○ |
| 05 Motosiklet kaydı | ● sahiplik | ○ sayfalama | ● formlar | ○ |
| 06 Fotoğraf yükleme | ● dosya | ● küçültme | ● ilerleme | ○ |
| 07 AI servisi | ● injection, maliyet | ● timeout | ○ bekleme | – |
| 08 Rapor ekranı | ○ güvenli render | ○ görseller | ● | ● |
| 09 Geçmiş | ● silme | ● sayfalama | ● | ○ |
| 10 Test ve denetim | ● | ● ölçüm | ● a11y | ● görsel regresyon |
| 11 Yayın ve PWA | ● başlıklar, env | ● cache | ○ kurulum | ○ ikonlar |
| 12 Gelişmiş özellikler | ● moderasyon | ○ | ○ | ○ |
| 13 Tasarım ve hareket | ○ CSP | ● JS, LCP | ● hareketi azalt | ● |

Her faz dosyasında **“4 Temel İlke Kontrolü”** bölümü bu matrisin o faza ait ayrıntılı halidir.

---

## 7. Faz sonu 4 ilke kontrol listesi (denetimde kullanılır)

```text
[ ] (i)   Güvenlik   — Fazın güvenlik maddeleri karşılandı, en az bir negatif test var, sır sızıntısı yok
[ ] (ii)  Performans — Fazın bütçeleri ölçüldü ya da ölçüm gerekmiyorsa gerekçe yazıldı; gereksiz client JS/paket yok
[ ] (iii) UX         — 5 durum, hata mesajı formülü, 360 px ve klavye kontrolü yapıldı
[ ] (iv)  Tasarım    — Token dışı değer yok, bileşen tekrarı yok, ekran görüntüleri güncellendi
```

Bir madde **KANIT YOK** ise faz `BLOKE` kalır.
