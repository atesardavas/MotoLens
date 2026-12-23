# FAZ-12 — Karşılaştırma, topluluk ve piyasa

**Durum:** Bekliyor  
**Ön koşul:** FAZ-11  
**Kapsam:** Yalnızca bu faz. Sonraki faza ait geliştirmeyi başlatma.

> **Ödev kapsamı (K-38):** Bu fazın hangi işlerinin ödevden sonraya kaldığı `docs/ODEV_PLANI.md` içindedir. Ertelenen madde fazın kapanmasını engellemez; faz sonu notuna "ertelendi" yazılır.

## Amaç
Bu fazın amacı: karşılaştırma, topluluk ve piyasa adımını kontrollü ve test edilebilir şekilde tamamlamak.

## Yapılacaklar
- [ ] İki analiz edilmiş motosikleti ortak kriterlerle karşılaştırma özelliğini tasarla.
- [ ] Kriterlerin veri kaynağını ve eksik veri davranışını belirt.
- [ ] Topluluk odaları, davet, oylama ve moderasyon için tehdit modeli hazırla.
- [ ] Kullanıcı üretimli içerik için raporlama, engelleme ve kötüye kullanım önlemleri tasarla.
- [ ] Piyasa eğilimini yalnızca lisanslı/güvenilir ve tarihli veri kaynağı varsa geliştir.
- [ ] Abonelik/kredi düşünülüyorsa sağlayıcı, maliyet ve tüketici yükümlülüklerini ayrıca analiz et.
- [ ] Özellikleri ayrı alt fazlara böl; tümünü tek seferde geliştirme.

## Üretilecek çıktılar
- Gelişmiş özellikler PRD taslağı
- Topluluk/moderasyon güvenlik modeli
- Veri kaynağı ve iş modeli değerlendirmesi

## Kabul kriterleri
- [ ] Karşılaştırmada veri yoksa yapay puan üretilmez.
- [ ] Oylama çoğunluğu mekanik güvenlik kanıtı gibi sunulmaz.
- [ ] Topluluk içeriği raporlama ve moderasyonla desteklenir.
- [ ] Piyasa tahmini gerçek veri kaynağı ve tarih olmadan yayınlanmaz.
- [ ] Bu fazın alt özellikleri ayrı kabul kriterleriyle planlanır.

## 4 Temel İlke Kontrolü (bu faza özel)
Genel kurallar: `docs/DORT_TEMEL_ILKE.md` ve `.claude/rules/`. Çatışmada öncelik: Güvenlik → Performans → UX → Tasarım.

### (i) Güvenlik
- [ ] **Ana odak.** Topluluk özellikleri için tehdit modeli: spam, taciz, kişisel veri paylaşımı, moderasyon ve raporlama.
- [ ] Kullanıcı üretimli içerik her zaman kaçışlanmış (escaped) düz metin; yetki kontrolleri oda/üyelik bazında.

### (ii) Performans ve Hız
- [ ] Karşılaştırma ve topluluk listeleri sayfalı; realtime yalnızca gerçekten gerekiyorsa ve ölçüldükten sonra.

### (iii) Kullanıcı Deneyimi (UX)
- [ ] Oylama sonuçları mekanik güvenlik kanıtı gibi sunulmasın; karşılaştırmada eksik veri açıkça görünsün.

### (iv) Front-End Tasarım Kalitesi
- [ ] Yeni ekranlar mevcut tasarım sistemiyle üretilsin; yeni token/bileşen dokümana işlenmeden eklenmesin.

**Gizlilik:** Gerçek kullanıcı verisi, parola, API anahtarı veya gizli token'ı kodda, logda veya örnek dosyada tutma.

## Kapsam dışı / faza özel uyarı
Bu fazda hemen tüm özellikleri kodlama. Önce veri kaynağı, moderasyon, maliyet ve hukuki risk analizi yap; özellikleri bağımsız küçük fazlara ayır.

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
