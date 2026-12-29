---
paths:
  - "src/app/**/*.{ts,tsx,css}"
  - "src/components/**/*.{ts,tsx}"
  - "src/styles/**/*.css"
  - "src/app/globals.css"
---

# (iv) Front-End Design Quality Rules

> (iv) FRONT-END TASARIM KALİTESİ — Motolens tasarım tokenları, renk, tipografi, boşluk, görsel hiyerarşi, bileşen tutarlılığı, responsive düzen, animasyon ve özgünlük kuralları. — Yalnızca eşleşen dosyalarla çalışırken yüklenir.

Ayrıntı: `docs/DORT_TEMEL_ILKE.md` → Bölüm 5. Tasarım kaynağı: `docs/UI_UX_NOTES.md` (FAZ-02'de oluşturulur). Tasarım; erişilebilirlik ve kullanılabilirlikle çatışırsa UX kazanır.

## Tasarım tokenları (tek doğruluk kaynağı)
- Renk, font boyutu, boşluk, radius, gölge ve süre değerleri `src/app/globals.css` içindeki Tailwind v4 `@theme` tokenlarından gelir.
- Bileşenlerde **rastgele hex/rgb rengi** (`text-[#3a7bd5]`) ve **keyfi değer** (`mt-[13px]`, `w-[317px]`) kullanma. Zorunlu istisnayı yorum satırıyla gerekçelendir.
- Yeni bir renk veya boyut gerekiyorsa önce token olarak ekle, `docs/UI_UX_NOTES.md`'ye yaz, sonra kullan.

## Renk
- Bir ana renk (`primary`), nötr gri skalası ve anlamsal renkler: `success`, `warning`, `danger`, `info`.
- Risk renkleri ayrı token: `risk-low`, `risk-medium`, `risk-high`, `risk-unknown`. Her risk rengi bir ikon ve metin etiketiyle birlikte kullanılır.
- Renkler CSS değişkeni olarak tanımlanır; koyu temaya geçiş yalnızca değişken değiştirerek yapılabilmeli.
- Kontrast: metin ≥ 4.5:1, UI bileşenleri ≥ 3:1. Yeni renk çifti eklenince kontrast kontrol edilir.

## Tipografi
- En fazla 2 font ailesi; `next/font` ile; **Türkçe karakterleri (ç, ğ, ı, İ, ö, ş, ü) tam destekleyen** font seç ve `latin-ext` alt kümesini yükle.
- 5–6 basamaklı tip ölçeği (örn. `xs, sm, base, lg, xl, 2xl`); ölçek dışı boyut kullanma.
- Mobilde gövde metni ≥ 16 px, satır yüksekliği ≈ 1.5; okunabilir satır uzunluğu ≈ 60–75 karakter (`max-w-prose`).
- Kök elemanda `<html lang="tr">` — büyük harf dönüşümünde “i → İ” doğru çalışsın.
- Sayılarda tablo hizası gerekiyorsa `tabular-nums` kullan.

## Boşluk, düzen ve hiyerarşi
- 4 px tabanlı boşluk ölçeği; aynı tür öğeler arasında aynı boşluk.
- Her ekranda **tek bir birincil eylem** (primary buton). İkincil eylemler görsel olarak daha zayıf.
- Başlık hiyerarşisi atlanmaz (`h1 → h2 → h3`); her sayfada tek `h1`.
- İlgili bilgiler kart veya bölüm içinde gruplanır; gereksiz çerçeve/gölge kalabalığı yapılmaz.
- İçerik genişliği sınırlı bir container içinde; masaüstü yalnızca büyütülmüş mobil görünüm olmasın.

## Responsive düzen
- Mobil öncelikli; 360, 768 ve 1280 px kırılımlarında düzen bilinçli tasarlanır.
- Tablolar mobilde kart listesine veya yatay kaydırma olmadan okunabilir düzene dönüşür.
- Görsellerde sabit en-boy oranı (`aspect-ratio`) kullan; düzen kayması olmasın.

## Bileşen tutarlılığı
- Temel bileşenlerin tek kaynağı `src/components/ui` (shadcn/ui tabanlı). Aynı iş için ikinci bileşen yazma.
- Varyantları sınırlı tut: Button → `primary | secondary | ghost | destructive`; boyut → `sm | md | lg`.
- Durum stilleri tüm bileşenlerde tutarlı: hover, focus-visible, active, disabled, loading.
- Ekrana özgü bileşenler `src/components/<alan>/` altında; temel bileşenleri kopyalayıp değiştirme, varyant ekle.

## İkon, görsel dil ve hareket
- Tek ikon seti: `lucide-react`. Boyutlar tutarlı (16/20/24 px); dekoratif ikonlara `aria-hidden`.
- Boş durumlarda stok fotoğraf yerine sade ikon + kısa yönlendirici metin.
- Dokunuşa yanıt veren geçiş 150–250 ms sürer (açılma, durum değişimi).
- Sahne hareketi serbesttir (K-62): motosikletin gelişi, ışığın geçişi, sayfa ve liste girişi. Yalnızca CSS ile yapılır, bir kez oynar ve en geç 5 saniyede biter; metni gizlemez, kullanıcıyı bekletmez.
- Sürekli dönen öğe, otomatik oynayan video ve animasyon paketi yok. `prefers-reduced-motion` seçiliyken hiçbir şey oynamaz ve içerik eksiksiz görünür.

## Özgünlük ve marka
- Logo, renk paleti, metinler ve düzen Motolens'e özgüdür. AutoLens veya başka bir ürünün ekran görüntüsü, ikon seti, metni ya da düzeni kopyalanmaz.
- Microcopy (buton ve yardım metinleri) tutarlı bir ses tonuyla yazılır: sade, güven veren, abartısız.

## Kanıt ve kontrol
- FAZ-02'den itibaren her UI fazında ana ekranların 360 / 768 / 1280 px Playwright ekran görüntüsü (`tests/visual/`) güncellenir.
- Faz sonunda keyfi değer taraması: `grep -rnE "\[#|-\[[0-9]+px\]" src/` → bulunan her satır gerekçeli olmalı.
- `docs/DORT_TEMEL_ILKE.md` Bölüm 7'deki tasarım maddesi denetimde işaretlenir.
