# FAZ-06 — Fotoğraf yükleme ve depolama

**Durum:** Bekliyor  
**Ön koşul:** FAZ-03, FAZ-05  
**Kapsam:** Yalnızca bu faz. Sonraki faza ait geliştirmeyi başlatma.

## Amaç
Bu fazın amacı: fotoğraf yükleme ve depolama adımını kontrollü ve test edilebilir şekilde tamamlamak.

## Yapılacaklar
- [ ] Yeni analiz için en fazla 6 görsel seçimini uygula; sınırlar merkezi konfigürasyonda olsun.
- [ ] JPEG, PNG, WebP kabul et; tarayıcıda seçilen kaynak dosya ≤ 8 MB, sunucuya gelen küçültülmüş dosya ≤ 4 MB (K-02).
- [ ] Fotoğrafları route handler'a tek tek gönder; Server Action kullanma.
- [ ] Uzantıya güvenme; MIME ve dosya imzasını sunucuda kontrol et.
- [ ] Dosya adını sunucu tarafında UUID ile üret; kullanıcı dosya adını path olarak kullanma.
- [ ] Private bucket'a kullanıcı/analiz path yapısıyla yükle.
- [ ] Yükleme ve fotoğraf silmeyi yalnızca `draft` durumundaki analizde kabul et.
- [ ] Yükleme sırasında ilerleme, iptal, hata ve yeniden deneme durumlarını göster.
- [ ] Silme işlemi DB kaydı ve Storage nesnesini tutarlı temizlesin.

## Üretilecek çıktılar
- Güvenli upload servis/route
- Fotoğraf önizleme ve yükleme UI
- Dosya doğrulama ve sahiplik testleri

## Kabul kriterleri
- [ ] Desteklenmeyen tür, aşırı boyut ve fazla dosya reddedilir.
- [ ] Kullanıcı başka kullanıcının dosyasını alamaz/silemez.
- [ ] Storage nesneleri public değildir; signed URL kısa ömürlüdür.
- [ ] Yükleme hatası UI'ı kilitlemez ve kullanıcıya açıklanır.

## 4 Temel İlke Kontrolü (bu faza özel)
Genel kurallar: `docs/DORT_TEMEL_ILKE.md` ve `.claude/rules/`. Çatışmada öncelik: Güvenlik → Performans → UX → Tasarım.

### (i) Güvenlik
- [ ] **Ana odak.** Sunucuda adet (≤ 6), boyut (≤ 4 MB), MIME ve dosya imzası kontrolü.
- [ ] Görsel yeniden kodlansın ve **EXIF/GPS metadata silinsin**; dosya adı UUID.
- [ ] Private bucket, ≤ 10 dk signed URL; başka kullanıcının dosyasını alma/silme negatif testi.
- [ ] Kısmi başarısızlıkta DB ve Storage tutarlı kalsın (yetim dosya bırakma).

### (ii) Performans ve Hız
- [ ] **Ana odak.** Yükleme öncesi istemci tarafında uzun kenar ≤ 2048 px'e küçültme (zorunlu).
- [ ] Önizlemeler sunucuda üretilen küçük kopya olsun ve `unoptimized` gösterilsin; tam boyut yalnızca gerektiğinde.
- [ ] Birden fazla dosya paralel ama sınırlı eşzamanlılıkla (örn. 2–3) yüklensin.

### (iii) Kullanıcı Deneyimi (UX)
- [ ] **Ana odak.** Yükleme öncesi format, boyut, adet ve gizlilik açıklaması gösterilsin; fotoğrafın AI servisine gönderileceği ve plaka/yüz/adres uyarısı yer alsın (K-05).
- [ ] Dosya başına ilerleme, iptal, hata ve yeniden deneme; bir dosyanın hatası diğerlerini durdurmasın.
- [ ] Mobilde kamera ve galeri seçimi gerçek cihazda denensin.

### (iv) Front-End Tasarım Kalitesi
- [ ] Fotoğraf ızgarası sabit en-boy oranlı, tutarlı boşluklu; seçili/hatalı/yükleniyor durumları aynı görsel dilde.
- [ ] Sürükle-bırak alanı masaüstünde, büyük dokunma alanı mobilde.

**Gizlilik:** Gerçek kullanıcı verisi, parola, API anahtarı veya gizli token'ı kodda, logda veya örnek dosyada tutma.

## Kapsam dışı / faza özel uyarı
Dosya upload işlemini public URL üzerinden yapma. Dosya içeriğini doğrula; görselleri mümkünse metadata temizliği/yeniden encode ile normalize et. Güvenilir image processing paketi gerekirse önce gerekçelendir.

## Claude Code'a verilecek prompt

```text
Yalnızca FAZ-06-fotograf-yukleme-ve-depolama dosyasında tanımlanan FAZ-06 kapsamını uygula.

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
