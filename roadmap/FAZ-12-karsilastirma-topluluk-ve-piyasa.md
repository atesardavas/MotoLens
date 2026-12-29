# FAZ-12 — Karşılaştırma, topluluk ve piyasa

**Durum:** Tamamlandı  
**Ön koşul:** FAZ-11 (tamamlandı); K-63 gereği FAZ-13'ten sonra  
**Kapsam:** Yalnızca iki motosikleti karşılaştırma. Topluluk ve piyasa ertelendi (K-63).

> **Ödev kapsamı (K-38, K-63):** Ertelenen madde fazın kapanmasını engellemez.

## Amaç
Kullanıcı, raporu hazır iki motosikletini aynı başlıklar altında yan yana görür. Ekran karar vermez; neyin görüldüğünü, neyin bilinmediğini gösterir.

## Yapılacaklar
- [x] Karşılaştırılacak iki motosikletin seçimi (JavaScript'siz de çalışır). → Kanıt: `comparison-options.tsx`; `karsilastirma.spec.ts` "JavaScript kapalıyken"
- [x] Yan yana karşılaştırma: genel risk, kanıt kalitesi, fotoğraf sayısı, motosiklet bilgileri, bulguların önemi ve güveni, değerlendirilemeyen konular. → Kanıt: `comparison-table.tsx`; `karsilastirma.spec.ts`
- [x] Kriterlerin veri kaynağı ve eksik veri davranışı (aşağıdaki tablo). → Kanıt: aşağıdaki tablo; `comparison.test.tsx`
- [x] Analizler sayfasında giriş noktası. → Kanıt: raporu hazır kayıt varsa "Karşılaştır" düğmesi; `karsilastirma.spec.ts`

Ertelendi (K-63), bu fazda yapılmaz:
- Topluluk odaları, davet, oylama ve moderasyon; tehdit modeli, raporlama ve engelleme.
- Piyasa eğilimi ve veri kaynağı.
- Abonelik / kredi.

### Kriterler, kaynak ve eksik veri

Yeni AI çağrısı ve veritabanı değişikliği yoktur; hepsi kayıtlı veridir.

| Kriter | Kaynak | Eksikse |
|---|---|---|
| Genel risk | Rapor (`readReport`, K-41 ve K-42 geçerli) | Rapor bozuksa karşılaştırma açılmaz, nedeni yazar |
| Kanıt kalitesi | Rapor | – (zorunlu alan) |
| İncelenen fotoğraf sayısı, inceleme tarihi | Analiz kaydı | – |
| Tür, model yılı | Motosiklet kaydı | – (zorunlu alan) |
| Kilometre, istenen fiyat | Motosiklet kaydı; kullanıcı yazar, doğrulanmaz | "Bilinmiyor" |
| Bulgular: bölge, önem, güven | Rapor | "Görünür bulgu yok" + bunun ne anlama gelmediği |
| Değerlendirilemeyen konular | Rapor | Sabit beş konu her zaman vardır |

## Kabul kriterleri
- [x] Yapay puan, kazanan veya "bunu al" yoktur; bulgu sayısı sonuç gibi sunulmaz. → Kanıt: `comparison.test.tsx` "puan veya kazanan yoktur"; ekranda "Bulgu sayısı tek başına sonuç değildir"
- [x] Eksik kilometre ve fiyat "Bilinmiyor" yazar. → Kanıt: `comparison.test.tsx`, `karsilastirma.spec.ts`
- [x] "Yetersiz kanıt" düşük risk gibi durmaz. → Kanıt: kesik çizgili rozet + "Düşük risk demek değildir"; `comparison.test.tsx`
- [x] Fotoğraf sayısı veya kanıt kalitesi farklıysa ya da kanıt yetmediyse karşılaştırmanın sınırlı olduğu ve nedeni yazar. → Kanıt: `getComparisonLimits`; `comparison.test.tsx`, `karsilastirma.spec.ts`
- [x] Ekspertiz uyarısı görünür. → Kanıt: `comparison.test.tsx`, `karsilastirma.spec.ts`
- [x] Raporu olmayan veya bozuk kayıt karşılaştırılmaz; nedeni ve çıkış yolu yazar. → Kanıt: `karsilastirma.spec.ts`, `tests/db/comparison.test.ts`
- [x] Karşılaştırılacak ikinci rapor yoksa boş durum ne yapılacağını söyler. → Kanıt: `karsilastirma.spec.ts`

## 4 Temel İlke Kontrolü (bu faza özel)
Genel kurallar: `docs/DORT_TEMEL_ILKE.md` ve `.claude/rules/`. Çatışmada öncelik: Güvenlik → Performans → UX → Tasarım.

### (i) Güvenlik
- [x] **Ana odak.** İki kaydın sahipliği de sunucuda denetlenir. Başkasının, olmayan ve biçimi bozuk kimlik aynı 404'ü verir (negatif test). → Kanıt: `tests/db/comparison.test.ts` (T-01, RLS dahil), `karsilastirma.spec.ts` (gerçek 404)
- [x] AI metni ve kullanıcı metni yalnızca düz metin olarak yazılır. → Kanıt: `comparison.test.tsx` (HTML kaçışlanır)

### (ii) Performans ve Hız
- [x] Seçim listesi 20'şer kayıttır; sayfa en çok 3 veritabanı sorgusu yapar. → Kanıt: liste 1 sorgu, seçilenler 1 sorgu; `tests/db/comparison.test.ts` sayar
- [x] Yeni sayfalar 170 KB JS bütçesinin içindedir (`js-butcesi.spec.ts`). → Kanıt: üç adımda da 156,9 KB; `js-butcesi.spec.ts` ilk ve son adımı denetler

### (iii) Kullanıcı Deneyimi (UX)
- [x] 360 px'te iki sütun okunur, yatay kaydırma yoktur; klavye ve ekran okuyucu için gerçek tablo başlıkları vardır. → Kanıt: `expectSoundLayout`; gerçek `<table>`, `columnheader` ve `rowheader`
- [x] Eksik veri ve karşılaştırmanın sınırı açıkça görünür. → Kanıt: yukarıdaki maddeler

### (iv) Front-End Tasarım Kalitesi
- [x] Var olan token, bileşen ve hareket sınıfları kullanılır; yeni token ve paket yoktur. → Kanıt: yeni token, hareket ve paket yok; keyfi değer taraması 0 satır

**Gizlilik:** Gerçek kullanıcı verisi, parola, API anahtarı veya gizli token'ı kodda, logda veya örnek dosyada tutma.

## Kapsam dışı / faza özel uyarı
Topluluk, davet, oylama, piyasa fiyatı ve abonelik kodlanmaz. Teslim (5 Ocak 2027) tehlikeye girerse ilk bırakılacak iş bu fazdır (K-63).

## Claude Code'a verilecek prompt

```text
Yalnızca FAZ-12-karsilastirma-topluluk-ve-piyasa dosyasında tanımlanan FAZ-12 kapsamını uygula.

Önce aktif faz dosyasını ve `ROADMAP.md` içindeki bağımlılıklarını oku. `PROJE_BILGISI.md` ve `TEKNOLOJI_KARARLARI.md` dosyalarına yalnızca bu faz için gereken kararları doğrulamak üzere başvur. `.claude/rules/` kuralları otomatik uygulanır; tüm roadmap dosyalarını veya önceki sohbetleri tekrar bağlama yükleme.

Mevcut dosyaları, git durumunu ve kullanıcı değişikliklerini incele. Ön koşul eksikse durup nedeni açıkla. Sadece aktif fazın görevlerini yap; kapsamı genişletme ve sonraki fazın koduna geçme. Belirsiz kararı varsayım olarak işaretle.

Uygun testleri çalıştır; çalıştırılmayan testi başarılı gösterme. Mevcutsa `lint`, `typecheck`, test ve `build` komutlarını kullan; eksik script uydurma.

Faz dosyasındaki “4 Temel İlke Kontrolü” maddelerini (Güvenlik, Performans, UX, Front-End Tasarım) görevin parçası say.

Sonuçta değişen dosyaları, çalıştırılan komutların gerçek çıktılarını, kabul kriterlerine ait kanıtları, her ilke için “karşılandı / kısmen / uygulanmadı + kanıt” içeren 4 ilke raporunu ve açık riskleri raporla. Kanıtlanmayan checkbox'ı işaretleme ve fazı kendiliğinden kapatma.
```

## Açık riskler
- Bu sayfada `loading.tsx` yoktur (gerçek 404 için). Veritabanı yavaşsa eski sayfa ekranda kalır; rapor sayfasındaki davranışla aynıdır.
- Değerlendirilemeyen konular metin olarak eşleştirilir. AI aynı konuyu farklı yazarsa "İkisinde de" yerine ayrı ayrı görünür.
- Gerçek telefon, Safari ve ekran okuyucuyla denenmedi.

## Faz sonu notu
- Tamamlanma tarihi: 29.12.2026 (kod `0e1acee`) · PR 17: https://github.com/atesardavas/MotoLens/pull/17
- Yapılanlar: yalnızca karşılaştırma. Topluluk, piyasa ve abonelik ertelendi (K-63). Migration, yeni paket, AI çağrısı ve ayar değişikliği yok. Kurallar: K-64.
- Test sonucu (29.12.2026, yerel): `lint`, `typecheck`, `format:check` geçti; Vitest 259/259; veritabanı 158/158; Playwright 197 geçti, 3 atlandı.
- axe-core (geçici test, depoda yok): seçim, ikinci seçim ve karşılaştırma; 360 ve 1280 px, iki tema, 12 taramada 0 ihlal.
- Hız (geçici test, depoda yok): 360 px, yavaşlatılmış ağ ve işlemci (1,6 Mb/s, 150 ms, 4 kat), 3 ölçüm. Seçim: LCP 780 · 768 · 788 ms, CLS 0; denetimde ikinci seçim adımında CLS 0,025. Karşılaştırma: LCP 748 · 772 · 748 ms, CLS 0,002. Lighthouse ve INP ölçülmedi.
- Hata ekranı (geçici test, depoda yok): veritabanı servisi durdurulup üç adım açıldı; "Raporların yüklenemedi" ve "Tekrar dene" göründü.
- Claude denetimi (`d86bd7c`): `GEÇİŞE HAZIR`, P0/P1 yok. Üç P2 yayından sonra kullanıcının isteğiyle giderildi (29.12.2026): motosiklet adları kaydırırken üstte kalıyor; "Tekrar dene" listenin aynı sayfasını açıyor; risk bilgisi okunamayan rapor listede "Rapor okunamıyor" yazıyor ve seçilemiyor. Raporun başka bir yeri bozuksa nedeni seçince yazar. Bu düzeltme için ayrı denetim oturumu açılmadı; testler: Vitest 260/260, `karsilastirma.spec.ts` 14/14, kalanı GitHub kontrollerinde.
- 4 ilke raporu:
  - Güvenlik: karşılandı. Sahiplik serviste ve RLS'te; başkasının, olmayan ve bozuk kimlik aynı 404.
  - Performans: karşılandı. Sorgu sayısı, JS, LCP ve CLS hedefin içinde.
  - UX: karşılandı. Boş, bozuk rapor ve sınır durumları kalıcı testle, hata ekranı geçici testle denendi; axe 0 ihlal.
  - Tasarım: karşılandı. Var olan token ve bileşenler; 360, 768 ve 1280 px görüntüleri `tests/visual/ekranlar/karsilastirma-*`.
- İlke çatışması: Gerçek 404 (güvenlik) için yükleniyor ekranı konmadı.
