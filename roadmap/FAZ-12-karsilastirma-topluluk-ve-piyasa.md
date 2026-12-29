# FAZ-12 — Karşılaştırma, topluluk ve piyasa

**Durum:** Devam ediyor  
**Ön koşul:** FAZ-11 (tamamlandı); K-63 gereği FAZ-13'ten sonra  
**Kapsam:** Yalnızca iki motosikleti karşılaştırma. Topluluk ve piyasa ertelendi (K-63).

> **Ödev kapsamı (K-38, K-63):** Ertelenen madde fazın kapanmasını engellemez.

## Amaç
Kullanıcı, raporu hazır iki motosikletini aynı başlıklar altında yan yana görür. Ekran karar vermez; neyin görüldüğünü, neyin bilinmediğini gösterir.

## Yapılacaklar
- [ ] Karşılaştırılacak iki motosikletin seçimi (JavaScript'siz de çalışır).
- [ ] Yan yana karşılaştırma: genel risk, kanıt kalitesi, fotoğraf sayısı, motosiklet bilgileri, bulguların önemi ve güveni, değerlendirilemeyen konular.
- [ ] Kriterlerin veri kaynağı ve eksik veri davranışı (aşağıdaki tablo).
- [ ] Analizler sayfasında giriş noktası.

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
- [ ] Yapay puan, kazanan veya "bunu al" yoktur; bulgu sayısı sonuç gibi sunulmaz.
- [ ] Eksik kilometre ve fiyat "Bilinmiyor" yazar.
- [ ] "Yetersiz kanıt" düşük risk gibi durmaz.
- [ ] Fotoğraf sayısı veya kanıt kalitesi farklıysa ya da kanıt yetmediyse karşılaştırmanın sınırlı olduğu ve nedeni yazar.
- [ ] Ekspertiz uyarısı görünür.
- [ ] Raporu olmayan veya bozuk kayıt karşılaştırılmaz; nedeni ve çıkış yolu yazar.
- [ ] Karşılaştırılacak ikinci rapor yoksa boş durum ne yapılacağını söyler.

## 4 Temel İlke Kontrolü (bu faza özel)
Genel kurallar: `docs/DORT_TEMEL_ILKE.md` ve `.claude/rules/`. Çatışmada öncelik: Güvenlik → Performans → UX → Tasarım.

### (i) Güvenlik
- [ ] **Ana odak.** İki kaydın sahipliği de sunucuda denetlenir. Başkasının, olmayan ve biçimi bozuk kimlik aynı 404'ü verir (negatif test).
- [ ] AI metni ve kullanıcı metni yalnızca düz metin olarak yazılır.

### (ii) Performans ve Hız
- [ ] Seçim listesi 20'şer kayıttır; sayfa en çok 3 veritabanı sorgusu yapar.
- [ ] Yeni sayfalar 170 KB JS bütçesinin içindedir (`js-butcesi.spec.ts`).

### (iii) Kullanıcı Deneyimi (UX)
- [ ] 360 px'te iki sütun okunur, yatay kaydırma yoktur; klavye ve ekran okuyucu için gerçek tablo başlıkları vardır.
- [ ] Eksik veri ve karşılaştırmanın sınırı açıkça görünür.

### (iv) Front-End Tasarım Kalitesi
- [ ] Var olan token, bileşen ve hareket sınıfları kullanılır; yeni token ve paket yoktur.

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

## Faz sonu notu

- Tamamlanma tarihi: 
- Test sonucu: 
- Claude denetimi: Bekliyor
- 4 ilke raporu (Güvenlik / Performans / UX / Tasarım): 
- İlke çatışması ve seçilen çözüm: 
- Açık riskler:
