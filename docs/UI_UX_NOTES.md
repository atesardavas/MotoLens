# UI/UX Notları — Motolens tasarım sistemi

**Sürüm:** FAZ-13 (29.12.2026; ilk sürüm FAZ-02) · **Token kaynağı:** `src/app/globals.css` · **Bileşen kaynağı:** `src/components/ui`

## 1. Görsel yön

Yön: **"Far ışığı"** (K-62, kullanıcı seçti). Karanlık bir garajda bir ışık motosikletin üstünden geçer; aydınlanan yer görülür, görülemeyen kesik çizgiyle kalır.

| Karar | Neden? |
|---|---|
| Ana görsel, sıfırdan çizilmiş motosiklettir (`motorcycle-drawing.tsx`) | Ürünün asıl sorusunu gösterir: fotoğrafta ne görülür, ne görülmez? |
| **Düz çizgi = görülen, kesik çizgi = görülemeyen veya henüz olmayan** | Tek kural her yerde geçerlidir: çizim, "değerlendirilemeyenler", "yetersiz kanıt" rozeti |
| Sahne koyu petrol (`hero`) zemindedir, iki temada da | Işık ancak koyuda görünür; sayfanın kalanı cihazın temasını izler |
| Ana renk petrol, ışık soluk sarı (`lamp`) | Risk renkleriyle karışmaz; `lamp` durum anlatmaz |
| Archivo, başlıkta geniş kesim (`wdth` 110) | Tek dosya; ç, ğ, ı, İ, ö, ş, ü ve ₺ vardır |
| Logo: cıvata başı + mercek | Motosiklete ve incelemeye özgü; `src/components/layout/logo.tsx` |

**AutoLens'ten fark:** Puan, oylama ve piyasa bilgisi yoktur. Renk, logo, çizim, metin ve düzen bu fazda sıfırdan hazırlandı; AutoLens'ten hiçbir öğe alınmadı.

## 2. Tokenlar

Tailwind'in hazır renk, yazı, köşe ve gölge değerleri kapatıldı (`initial`). Listede olmayan bir değer sınıf olarak çalışmaz.

### Renk

Hex değerleri açık temaya aittir ve bilgi içindir; kaynak `oklch` değerleridir.

| Token | Yaklaşık hex | Kullanım |
|---|---|---|
| `background` / `foreground` | `#ffffff` / `#10252c` | Sayfa zemini / metin |
| `card` | `#eef5f6` | Panel zemini (çerçevesiz). Form alanının zemini `background`'dır |
| `muted` / `muted-foreground` | `#dfeaed` / `#485c62` | İkincil zemin / ikincil metin |
| `border` | `#c8d3d6` | Süs çizgisi (tek başına bilgi taşımaz) |
| `input` | `#6b7e85` | Form alanı ve ikincil buton çerçevesi |
| `primary` / `primary-hover` | `#005161` / `#003d4b` | Ana renk / üzerine gelince |
| `primary-foreground` | `#f6fbfc` | Ana renk üzerindeki yazı |
| `hero` / `hero-foreground` / `hero-muted` | `#002730` / `#f6fbfc` / `#aacfd7` | Sahne, öne çıkan rapor, genel sonuç, fotoğraf seçimi; karanlık temada da koyu kalır |
| `hero-deep` | `#001a21` | Garajın zemini, gece yolu, sahnedeki fotoğraf kutuları (FAZ-15) |
| `lamp` / `lamp-foreground` | `#fff3cd` / `#0b2027` | Işık, çizimdeki işaretler, ana sayfa düğmesi |
| `bike-*` | – | Yalnızca çizimler; `bike-rust` pas ve çatlak |
| `overlay` | – | İletişim kutusunun arkasındaki karartma |
| `ring` | `#0074a6` | Focus çizgisi (petrol zeminde beyaza döner) |
| `success`, `warning`, `danger`, `info` | `#1a613a`, `#794d0b`, `#a92321`, `#185a89` | Uyarı ve durumlar; her birinin `-soft` zemini var |
| `risk-low`, `risk-medium`, `risk-high`, `risk-unknown` | `#13604c`, `#794d0b`, `#a92321`, `#3d5157` | Risk ve önem rozeti; her birinin `-soft` zemini var |

### Kontrast

Hedef: metin ≥ 4,5:1, arayüz parçası ≥ 3:1. 38 çift, iki temada da `tests/unit/design-tokens.test.ts` ile her testte denetlenir. Tablo açık temaya aittir.

| Çift | Oran | Çift | Oran |
|---|---:|---|---:|
| metin / zemin | 15,9 | lamp / hero | 14,2 |
| ikincil metin / zemin | 7,1 | risk-low / soft | 6,5 |
| ikincil metin / card | 6,4 | risk-medium / soft | 6,5 |
| ikincil metin / muted | 5,8 | risk-high / soft | 6,2 |
| primary / zemin | 8,9 | risk-unknown / soft | 6,9 |
| primary / card | 8,1 | input çerçevesi / zemin | 4,2 |
| hero-muted / hero | 9,5 | focus çizgisi / zemin | 5,2 |

### Yazı

| Token | Boyut / satır | Kullanım |
|---|---|---|
| `text-xs` | 12 / 16 px | Yalnızca telefondaki alt menü |
| `text-sm` | 14 / 21 px | Yardım metni, rozet, tarih |
| `text-base` | 16 / 24 px | Gövde |
| `text-lg` | 19 / 28 px | Giriş paragrafı, küçük başlık |
| `text-xl` | 23 / 28 px | `h2` |
| `text-2xl` | 32 / 36 px | `h1` |
| `text-display` | 28–52 px / 1,04 | Yalnızca ana sayfa başlığı |

Aile: Archivo (değişken; gövde 400 ve 600, başlık 700 ve geniş kesim); `latin` + `latin-ext`. Satır yükseklikleri tam pikseldir (K-62).

### Boşluk, köşe, gölge, süre

| Grup | Değer |
|---|---|
| Boşluk | 4 px'in katları (`--spacing`) |
| Köşe | `sm` 7 px (rozet), `md` 12 px (buton, alan), `lg` 20 px (panel) |
| Gölge | Yalnızca `overlay` (iletişim kutusu). Panellerde gölge ve çerçeve yok, zemin farkı var |
| Süre | Dokunuşa yanıt 180 ms; sahne süreleri aşağıda. İskeletler hareketsizdir; sürekli dönen öğe yok |
| Genişlik | `max-w-page` 1152 px, `max-w-form` 432 px, `max-w-2xl` 672 px (iki sütunlu form), `max-w-prose` metin |
| Sayfa boyu | Kişisel sayfalarda `<main>` en az bir ekran boyudur (`min-h-svh`). Alt bilgi kaydırınca görünür; karşılığında iskeletten içeriğe geçişte sayfa kaymaz |
| Yükleniyor ekranı | Başlık, açıklama ve sabit bilgi gerçektir; yalnızca verinin yeri iskelettir (K-53) |

### Hareket (K-62)

Hepsi `src/app/globals.css` sonundadır; JavaScript inmez. Hareketsiz hâl varsayılandır, hareket yalnızca `prefers-reduced-motion: no-preference` içinde açılır. `tests/e2e/hareket.spec.ts` denetler.

| Hareket | Nerede? | Süre |
|---|---|---|
| Motosiklet gelir, tekerleri döner, fren yapınca öne eğilir (`ride`) | Ana sayfa, hesap sayfaları, boş durumlar, bekleme, yeni motosiklet, 404 | 1,4 sn |
| Far yanar (`headlight`) | Küçük sahneler | 0,5 sn |
| Işık tarar, işaretler çıkar (`night`, `beam`, `pin`) | Ana sayfa; bekleme ekranında iki kez geçer | 1,3 sn (geçiş başına) |
| Sayfa alttan gelir, üstünden ışık geçer (`arrive`, `light-pass`) | Bölüm değişince | 0,42 / 1,1 sn |
| Satırlar soldan sırayla gelir (`arrive-list`) | Listeler, fotoğraf ızgarası | 0,55 sn |
| Işık kaydırdıkça fotoğraftan geçer; adımların yolu uzar | Rapor, ana sayfa | Kaydırmaya bağlı |
| Menüdeki ışık yeni bölüme kayar (`tab-bar`) | Alt ve üst menü | 0,38 sn |

### Karanlık tema

Var (K-08, K-67). Seçim yoksa cihazın ayarını izler. Üst menüdeki ve üç çizgi menüdeki düğme seçimi `tema` çerezine (`acik` / `karanlik`) yazar; sunucu `<html data-theme>` yazdığı için yanlış tema görünmez, ek script gerekmez. Başka çerez değeri yok sayılır. Yalnızca renk değişkenleri değişir: ana renk açılır (`primary` açık petrol), üstündeki yazı koyulaşır. Bileşenlerde `dark:` sınıfı kullanılmaz. Birim testi, açık temadaki her rengin karanlıkta da tanımlı olmasını şart koşar.

## 3. Bileşenler

| Bileşen | Varyantlar | Not |
|---|---|---|
| `Button` | `primary`, `secondary`, `ghost`, `destructive` · `sm`, `md`, `lg` | En az 44 px. `pending`: focus kaybolmaz, ikinci tıklama çalışmaz |
| `Field` + `Input` | – | Görünür etiket, ipucu, alan hatası. Hata için yer ayrılır, buton kaymaz. `groupDigits`: 12500 → 12.500 |
| `SelectField`, `TextareaField`, `ChoiceField` | – | `Field` ile aynı etiket ve hata davranışı. Liste tarayıcınındır; `ChoiceField` yan yana tek seçimdir |
| `FormSection` | – | Uzun formda başlıklı alan grubu |
| `Form` | – | İlk hatalı alana gider, hata sayısını duyurur |
| `ActionForm` | – | Server action sonucu, bekleme ve bağlantı hatası; yazılanlar silinmez |
| `Card` | `solid`, `unseen` | `solid` çerçevesizdir, `unseen` kesik çizgilidir |
| `Badge` | `neutral`, `info`, `success`, `danger`, `risk-*` · `md`, `lg` | İkon zorunludur; `lg` yalnızca raporun genel sonucu |
| `Alert` | `info`, `success`, `warning`, `danger` | – |
| `ConfirmDialog` | – | İçine form alanı (şifre) konabilir. İlk focus "Vazgeç"te; Esc ile kapanır. Beklerken düğme metni değişir, hata pencerede yazılır |
| `SiteMenu` | – | Üç çizgi menü. Tarayıcının `popover` özelliğini kullanır: JavaScript'siz açılır, Esc ile kapanır, focus düğmeye döner |
| `ThemeToggle` | – | Metni sonraki temayı söyler: "Karanlık temaya geç" |
| `PublicHero`, `PageLink` | – | Tanıtım sayfalarının açılışı ve altı çizili bağlantısı |
| `FirstSteps`, `GuideLinks` | – | Boş panel ve boş motosiklet listesinde üç adım; dolu panelde rehber bağlantısı |
| `Skeleton` | – | Hareketsiz |

shadcn/ui 21.12.2026'da CLI 4.24.1 ile kuruldu (`components.json`). Yapısı ve adlandırması korunur. Bileşenler tarayıcının kendi öğelerini (`<button>`, `<dialog>`, form doğrulaması) kullanır. Bu yüzden `@base-ui/react` kaldırıldı; ileride gereken bir shadcn bileşeni onu yeniden isteyebilir.

## 4. Ekranlar ve birincil eylem

Prototip şeridi ve `?durum=` örnek durumları FAZ-09'da kaldırıldı; bütün ekranlar gerçek veriyle çalışır.

| Ekran | Birincil eylem | Yükleniyor | Boş | Hata | Başarılı | Devre dışı |
|---|---|---|---|---|---|---|
| `/`, `/ornek-rapor`, `/rehber` | Hesap oluştur | Sabit sayfa, gerekmez | – | – | – | – |
| `/hakkinda` | Yok (okuma sayfası) | Sabit sayfa, gerekmez | – | – | – | – |
| `/giris` | Giriş yap | Buton "Giriş yapılıyor…" | Boş form | E-posta veya şifre hatalı; bağlantı kesildi | Panele veya kalınan sayfaya geçiş | Çok fazla deneme (kaç dakika bekleneceği) |
| `/kayit`, `/sifremi-unuttum`, `/dogrulama-gonder` | Hesap oluştur / Bağlantı gönder | Buton metni | Boş form | Bağlantı kesildi | "E-postanı kontrol et" | Çok fazla deneme |
| `/sifre-yenile` | Şifreyi kaydet | Buton "Kaydediliyor…" | Boş form | Kısa veya eski şifre | Panelde "Şifren değişti" | Bağlantı geçersizse sayfa açılmaz |
| `/panel` | Yeni analiz başlat | İskelet liste | İlk analizini başlat | Tekrar dene | Son 5 analiz | Kapalı eylem yok (K-51) |
| `/motosikletler` | Motosiklet ekle | İskelet liste | İlk motosikletini ekle | Tekrar dene | Liste; "Motosiklet silindi" | Kapalı eylem yok |
| `/motosikletler/yeni`, `/duzenle` | Kaydet / Değişiklikleri kaydet | Buton "Kaydediliyor…" | Boş form | Alan hatası; bağlantı kesildi | Ayrıntıda bildirim | Kaydedilirken buton kapalı |
| `/motosikletler/[id]` | Bu motosikleti analiz et | Yok: gerçek 404 için | "Yazılmadı" | Tekrar dene; bulunamadı | Kayıt | Silinirken buton kapalı |
| `/analizler` | Yeni analiz başlat | İskelet liste | Yeni analiz başlat | Tekrar dene; "Silme yarım kaldı" | Liste; "Analiz ve fotoğrafları silindi" | Silinirken buton kapalı |
| `/analizler/yeni` | Devam et | İskelet | Motosiklet yok | Tekrar dene | Fotoğraf ekranına geçiş | Çok fazla deneme |
| `/analizler/[id]` taslak | Analizi başlat | Dosya başına ilerleme | Henüz fotoğraf yok | Dosyanın yanında neden + Tekrar dene / Kaldır | Fotoğraf ızgarada | 6 fotoğrafta seçici; fotoğraf yokken, yükleme sürerken veya servis ayarlı değilken başlatma kapalı |
| `/analizler/[id]` durum | Geçmişe git / Tekrar dene | Adım listesi | – | Analiz tamamlanamadı; silme tamamlanamadı | Rapor açılır | Başlatılırken buton kapalı |
| `/analizler/[id]` rapor | Kontrol listesine git | Yok: gerçek 404 için | Görünür bulgu yok | Tekrar dene; bozuk kayıtta "Yeni analiz başlat" | Rapor; ayrıca "yetersiz kanıt" | Önizleme açılamazsa "Sayfayı yenile" |
| `/analizler/karsilastir` | Seçimde satırın kendisi; sonuçta Yeni karşılaştırma | Yok: gerçek 404 için | İki rapor gerekir; "Yeni analiz başlat" | Tekrar dene; "Bu analiz karşılaştırılamıyor" | İki sütunlu tablo ve sınırı | Birinci motosiklet yeniden seçilemez |
| `/profil` | Profili kaydet | İskelet | Ad boş | Tekrar dene | Profil kaydedildi | Kaydedilirken buton kapalı |

**Kırılımlar:** 360 px tek sütun ve altta sabit menü · 768 px üst menü, listeler tek satır, seçim ekranı iki sütun · 1280 px panel ve rapor iki sütunlu bölümler, ana sayfada metin + çizim.

## 5. Metin dili

Sade, "sen" dili, abartısız. Butonda ne olacağı yazar ("Gönder" değil, "Profili kaydet").

**Hata formülü: ne oldu + neden + ne yapabilirsin**

| Durum | Metin |
|---|---|
| Liste yüklenemedi | Analizlerin yüklenemedi. Bağlantı kesilmiş olabilir. Kayıtların silinmedi; sayfayı yeniden dene. |
| Giriş hatası | Giriş yapılamadı. E-posta veya şifre hatalı. Kontrol edip yeniden dene. |
| Analiz hatası | Analiz tamamlanamadı. İnceleme servisinden geçerli bir sonuç gelmedi. Fotoğrafların duruyor; yeniden deneyebilirsin. |
| Alan hatası | Şifre kısa. En az 8 karakter yaz. |
| Büyük fotoğraf | 1 dosya eklenmedi. foto.jpg: Dosya 8 MB'tan büyük. Daha küçük bir fotoğraf seç. |
| Kapalı buton | Bugünkü analiz sınırına ulaştın. Yarın yeniden başlatabilirsin. |

**Risk dili:** "Düşük risk" yanında onay işareti kullanılmaz; "alabilirsin" demek değildir. Önem ("Sorun gerçekse ne kadar ciddi?") ve güven ("Fotoğraftan ne kadar emin?") ayrı sorulardır.

**Rapor sözlüğü** (ekranda "Bu etiketler ne demek?" altında açılır; `report-glossary.tsx`, `risk-legend.tsx`)

| Kavram | Etiketler | Anlamı |
|---|---|---|
| Genel risk | Düşük, Orta, Yüksek risk, Yetersiz kanıt | Yalnızca fotoğrafta görünenlere göre. "Yetersiz kanıt" düşük risk değildir |
| Kanıt kalitesi | İyi, Sınırlı, Zayıf | Fotoğraflar bir bütün olarak ne kadar net ve yeterli? |
| Önem (bulgu başına) | Düşük, Orta, Yüksek önem, Önemi belirsiz | Sorun gerçekse ne kadar ciddi? |
| Güven (bulgu başına) | Az, Kısmen, Oldukça emin | Fotoğraf bunu ne kadar açık gösteriyor? |

## 6. Erişilebilirlik

- "İçeriğe geç" bağlantısı, görünür focus çizgisi, sayfa değişince focus başlıkta.
- Dokunma hedefleri ≥ 44 px, sayfa başına tek `h1` ve en fazla bir birincil eylem: `tests/e2e/ekranlar.spec.ts` bütün durumlarda denetler.
- axe-core taraması (360 px, 16 ekran ve durum, açık ve karanlık tema): 0 bulgu. Otomatik tarama her sorunu bulamaz; ekran okuyucu ve gerçek telefon denemesi yapılmadı.

## 7. Sonraki fazlara notlar

- `src/mocks/` içinde yalnızca ana sayfadaki örnek bulgu kaldı; ekranda örnek olduğu yazar.
- **FAZ-04 (yapıldı):** Hesap sayfaları ortada tek kartta; şifrede "Göster/Gizle"; çıkış üst menüde. `ActionForm` server action'lı formların ortak bileşenidir. 
- **FAZ-05 (yapıldı):** Menüde "Motosikletler"; liste mobilde kart, 768 px'ten itibaren sütunları hizalı panel. Yeni analizdeki motosikletler gerçek kayıttır; "Devam et" sonrası hâlâ mock'tur ve ekranda yazar.
- **FAZ-06 (yapıldı):** Fotoğraf ızgarası 4:3 oranlı; mobilde 2, 768 px'ten itibaren 3 sütun. Yüklenen, süren ve hatalı fotoğraf aynı kutuyu kullanır, hatalıda çerçeve kırmızıdır. Seçim alanının tamamı dokunma hedefidir, masaüstünde sürükle-bırak da alır. Yeni token yok.
- **FAZ-07:** Bekleme metni "En çok 5 dakika içinde sonuç veya hata burada yazar" der; bu, takılma süresidir (K-33), ölçüm değildir. Gerçek süre ölçülünce tipik süre yazılabilir. Yeni token ve temel bileşen yok; `StatusPoller` görünmez, durum değişince sayfayı yeniler.
- **FAZ-08 (yapıldı):** Genel sonuç petrol zeminde, yetersiz kanıtta zemin boş ve çerçeve kesik çizgili. Önem rozetle, güven çubukla gösterilir. Bulgu ↔ fotoğraf bağlantısı iki yönlüdür. 1024 px'ten itibaren fotoğraflar bulguların yanındadır; kaydırırken sabitlenmez (K-45). Yeni renk tokenı yok.
- **FAZ-09 (yapıldı):** Geçmiş mobilde kart, 768 px'ten itibaren tek panel; satırda 64 px önizleme, durum ve risk rozeti, durumun eylemi ve "Sil". Silinince focus başlığa geçer. Yeni token yok; "Taslak" ve "Silme yarım kaldı" rozetleri var olan tonları kullanır.
- **FAZ-11 (yapıldı):** Uygulama ikonları favicon ile aynı logodan `scripts/ikon-uret.mjs` ile üretilir. Telefonun kırptığı ikonlarda zemin petrol, logo beyazdır. Tema rengi üst menünün (`--card`), açılış ekranı sayfanın zeminidir (`--background`); eşitliği `manifest.test.ts` denetler. Yeni token yok.
- **FAZ-13 (yapıldı):** "Far ışığı" bütün ekranlara uygulandı. Panelde en yeni kayıt hazır raporsa büyük fotoğrafla öne çıkar. Listelerde satırın tamamı dokunma alanıdır. Yukarıdaki eski faz notlarında geçen kart, çerçeve ve petrol zemin tarifleri o günün görünümüdür.
- **FAZ-12 (yapıldı, yalnızca karşılaştırma):** Seçim, Analizler listesinin satırlarını kullanır. Sonuç gerçek bir tablodur; ölçüt başlığı iki sütunun üstünde durur, böylece 360 px'te değerlere yer kalır. Bilinmeyen bilgi "Bilinmiyor" yazar. Yeni token ve hareket yok (K-64).
