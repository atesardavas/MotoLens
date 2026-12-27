# FAZ-08 — Analiz raporu ve risk gösterimi

**Durum:** Bekliyor  
**Ön koşul:** FAZ-07  
**Kapsam:** Yalnızca bu faz. Sonraki faza ait geliştirmeyi başlatma.

## Amaç
Bu fazın amacı: analiz raporu ve risk gösterimi adımını kontrollü ve test edilebilir şekilde tamamlamak.

## Yapılacaklar
- [ ] AI raporu için okunabilir rapor sayfası oluştur.
- [ ] Genel risk, kanıt kalitesi, bulgular, fotoğraf referansları ve önerileri göster.
- [ ] Her bulguda önem ve güven seviyesini farklı kavramlar olarak sun.
- [ ] “Değerlendirilemeyen konular” bölümünü görünür göster.
- [ ] Raporun ekspertiz olmadığı uyarısını sonuçtan ayrı ve okunabilir sun.
- [ ] AI metnini güvenli biçimde render et; HTML çalıştırma.
- [ ] Küçük ekranda kart/accordion düzeni kullan.

> **FAZ-07 denetiminden not:** Kaydedilen `not_assessable` listesi 17 maddeye çıkabilir (AI'dan en fazla 12 + sunucunun eklediği 5 sabit konu). Rapor veritabanından okunurken 12 sınırı uygulanmamalıdır; yoksa geçerli rapor reddedilir.

## Üretilecek çıktılar
- Rapor bileşenleri ve sayfası
- Risk/kanıt gösterim sözlüğü
- Rapor görüntüleme testleri

## Kabul kriterleri
- [ ] Her raporda sınırlamalar ve değerlendirme dışı konular gösterilir.
- [ ] Risk rengi tek başına anlam taşımaz; metin etiketi de vardır.
- [ ] Bulgu fotoğraf referansı doğru görsele yönlendirir.
- [ ] Yetersiz kanıt durumu yüksek güvenli sonuç gibi sunulmaz.

## 4 Temel İlke Kontrolü (bu faza özel)
Genel kurallar: `docs/DORT_TEMEL_ILKE.md` ve `.claude/rules/`. Çatışmada öncelik: Güvenlik → Performans → UX → Tasarım.

### (i) Güvenlik
- [ ] AI metni yalnızca doğrulanmış alanlardan, düz metin olarak render edilsin; `dangerouslySetInnerHTML` yok.
- [ ] Rapor görselleri signed URL ile; rapor sayfası public cache'e düşmesin.

### (ii) Performans ve Hız
- [ ] Rapor görselleri küçük önizleme + istek üzerine büyütme (`next/dynamic` ile görsel büyütücü).
- [ ] Rapor sayfası LCP ≤ 2,5 sn (mobil, laboratuvar) ölçülsün.

### (iii) Kullanıcı Deneyimi (UX)
- [ ] **Ana odak.** Genel risk, kanıt kalitesi, bulgular, öneriler ve “Fotoğraftan değerlendirilemez” bölümü net sırayla.
- [ ] Önem ve güven ayrı kavramlar; “yetersiz kanıt” yüksek güvenli sonuç gibi görünmesin.
- [ ] Bulgudan ilgili fotoğrafa geçiş klavyeyle de çalışsın; “ekspertiz değildir” uyarısı görünür.

### (iv) Front-End Tasarım Kalitesi
- [ ] **Ana odak.** Risk rozetleri `risk-*` tokenlarıyla, ikon + metin etiketiyle.
- [ ] Mobilde kart/accordion, masaüstünde iki sütunlu (bulgular + fotoğraflar) düzen.
- [ ] Bilgi hiyerarşisi: özet en üstte, ayrıntı aşağıda; tek birincil eylem (“Kontrol listesine git”; “Kontrol listesini kaydet” açık karardır, A-07).
- [ ] Ekran görüntüleri (360/768/1280) güncellensin.

**Gizlilik:** Gerçek kullanıcı verisi, parola, API anahtarı veya gizli token'ı kodda, logda veya örnek dosyada tutma.

## Kapsam dışı / faza özel uyarı
Raporu AI cevabından doğrudan HTML oluşturup gösterme. Önceden doğrulanmış alanları kontrollü UI bileşenleriyle render et.

## Claude Code'a verilecek prompt

```text
Yalnızca FAZ-08-analiz-raporu-ve-risk-gosterimi dosyasında tanımlanan FAZ-08 kapsamını uygula.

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
