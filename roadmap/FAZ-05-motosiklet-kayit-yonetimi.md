# FAZ-05 — Motosiklet kayıt yönetimi

**Durum:** Bekliyor  
**Ön koşul:** FAZ-04  
**Kapsam:** Yalnızca bu faz. Sonraki faza ait geliştirmeyi başlatma.

## Amaç
Bu fazın amacı: motosiklet kayıt yönetimi adımını kontrollü ve test edilebilir şekilde tamamlamak.

## Yapılacaklar
- [ ] Yeni motosiklet/scooter kayıt formunu oluştur.
- [ ] Marka, model, yıl, kilometre, motor tipi, fiyat, para birimi ve notları doğrula.
- [ ] Kullanıcının kendi kaydını listeleme, görüntüleme, düzenleme ve silme işlemlerini ekle.
- [ ] Sayfalama veya makul liste limiti kullan.
- [ ] Boş liste, form hatası, başarı ve silme onayı durumlarını oluştur.
- [ ] Tüm sorgularda owner scope ve RLS korumasını koru.

## Üretilecek çıktılar
- Motosiklet CRUD servisleri ve sayfaları
- Zod şemaları
- CRUD testleri

## Kabul kriterleri
- [ ] Kullanıcı kendi kaydını oluşturup düzenleyebilir ve silebilir.
- [ ] Başka kullanıcı ID'si gönderilerek kayıt değiştirilemez.
- [ ] Yıl/km/fiyat için negatif veya mantıksız değerler engellenir.
- [ ] Mobil form kullanımında temel alanlar rahatça doldurulur.

## 4 Temel İlke Kontrolü (bu faza özel)
Genel kurallar: `docs/DORT_TEMEL_ILKE.md` ve `.claude/rules/`. Çatışmada öncelik: Güvenlik → Performans → UX → Tasarım.

### (i) Güvenlik
- [ ] **Ana odak.** Oluşturma/düzenleme/silme işlemlerinde `owner_id` her zaman oturumdan alınsın; istemciden gelen ID'ye güvenilmesin.
- [ ] Zod şeması: yıl, km, fiyat için alt/üst sınır; metin alanlarında uzunluk sınırı.
- [ ] Negatif test: başka kullanıcının kayıt ID'siyle düzenleme/silme denemesi reddedilsin.
- [ ] İlan URL'si sunucudan ziyaret edilmesin (SSRF/scraping yok).

### (ii) Performans ve Hız
- [ ] Liste sayfalı (≤ 20 kayıt), yalnızca gereken sütunlar seçili.
- [ ] Mutation sonrası yalnızca ilgili route `revalidatePath` ile yenilensin.

### (iii) Kullanıcı Deneyimi (UX)
- [ ] **Ana odak.** Form mantıklı gruplara bölünsün; km/fiyat `inputmode="numeric"` ve `tr-TR` biçiminde.
- [ ] Hata sonrası girilen veri korunsun; silmede neyin silineceğini söyleyen onay iletişim kutusu.
- [ ] Boş liste ekranı “İlk motosikletini ekle” eylemi sunsun.

### (iv) Front-End Tasarım Kalitesi
- [ ] Liste mobilde kart, masaüstünde düzenli ızgara/tablo düzeninde.
- [ ] Form bileşenleri `src/components/ui`'den; yeni varyant gerekiyorsa token ve dokümanla birlikte eklensin.

**Gizlilik:** Gerçek kullanıcı verisi, parola, API anahtarı veya gizli token'ı kodda, logda veya örnek dosyada tutma.

## Kapsam dışı / faza özel uyarı
Kayıt işlemlerini UI bileşenine gömme; servis katmanında doğrula. İlan URL değerini otomatik ziyaret etme veya scraping yapma.

## Claude Code'a verilecek prompt

```text
Yalnızca FAZ-05-motosiklet-kayit-yonetimi dosyasında tanımlanan FAZ-05 kapsamını uygula.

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
