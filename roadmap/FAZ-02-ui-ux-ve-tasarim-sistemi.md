# FAZ-02 — UI/UX ve tasarım sistemi

**Durum:** Bekliyor  
**Ön koşul:** FAZ-01  
**Kapsam:** Yalnızca bu faz. Sonraki faza ait geliştirmeyi başlatma.

## Amaç
Bu fazın amacı: ui/ux ve tasarım sistemi adımını kontrollü ve test edilebilir şekilde tamamlamak.

## Yapılacaklar
- [ ] Motolens için özgün renk, tipografi, boşluk, radius ve gölge tokenları tanımla.
- [ ] Mobil öncelikli ana layout, header, footer ve navigasyonu oluştur.
- [ ] Ekran iskeletleri: giriş, kayıt, dashboard, yeni analiz, analiz durumu, rapor, geçmiş, profil.
- [ ] Loading, empty, error, disabled ve success durumlarını tasarla.
- [ ] Formlar için etiket, klavye, focus ve hata mesajı erişilebilirliğini uygula.
- [ ] shadcn/ui bileşenlerini gerektiği kadar özelleştir; gereksiz UI kütüphanesi ekleme.

## Üretilecek çıktılar
- Tasarım tokenları ve temel UI bileşenleri
- Responsive sayfa iskeletleri
- Kısa `docs/UI_UX_NOTES.md`

## Kabul kriterleri
- [ ] 360px genişlikte temel akış yatay kaydırmasızdır.
- [ ] Klavye ile ana navigasyon ve formlar kullanılabilir.
- [ ] Ekranlar loading/empty/error durumlarına sahiptir.
- [ ] AutoLens görsel kimliği veya metinleri kopyalanmamıştır.

## 4 Temel İlke Kontrolü (bu faza özel)
Genel kurallar: `docs/DORT_TEMEL_ILKE.md` ve `.claude/rules/`. Çatışmada öncelik: Güvenlik → Performans → UX → Tasarım.

### (i) Güvenlik
- [ ] Mock veri açıkça `mock` olarak işaretlensin ve üretim akışına bağlanmasın.
- [ ] Formlarda ileride sunucu doğrulaması yapılacağını varsay; istemci doğrulamasını güvenlik kontrolü sanma.

### (ii) Performans ve Hız
- [ ] Fontlar `next/font` ile, yalnızca gereken ağırlıklarla yüklensin; CLS ≤ 0,1.
- [ ] Sayfa iskeletleri Server Component olsun; `use client` yalnızca etkileşimli küçük bileşenlerde.
- [ ] Görsel yer tutucularında sabit en-boy oranı kullan.

### (iii) Kullanıcı Deneyimi (UX)
- [ ] Her ekran iskeletinde 5 durum (yükleniyor, boş, hata, başarılı, devre dışı) tasarlansın.
- [ ] 360 px'te yatay kaydırma yok; dokunma hedefleri ≥ 44 px; klavye ile navigasyon ve formlar çalışsın.
- [ ] Hata mesajı formülü (ne oldu + neden + ne yapabilirsin) örnek metinlerle `docs/UI_UX_NOTES.md`'ye yazılsın.

### (iv) Front-End Tasarım Kalitesi
- [ ] **Bu fazın ana odağı.** Renk (primary, nötr, anlamsal, risk), tip ölçeği, 4 px boşluk ölçeği, radius, gölge ve süre tokenlarını `@theme` içinde tanımla.
- [ ] Buton, input, kart, rozet, uyarı ve iletişim kutusu bileşenlerini sınırlı varyantlarla `src/components/ui` içinde oluştur.
- [ ] `docs/UI_UX_NOTES.md`: token tablosu, kontrast değerleri, bileşen varyantları, ekran başına birincil eylem.
- [ ] Ana ekranların 360 / 768 / 1280 px Playwright ekran görüntülerini al (`tests/visual/`).
- [ ] Keyfi değer taraması (`grep`) temiz olsun; AutoLens'e benzeyen öğe olmasın.

**Gizlilik:** Gerçek kullanıcı verisi, parola, API anahtarı veya gizli token'ı kodda, logda veya örnek dosyada tutma.

## Kapsam dışı / faza özel uyarı
Bu fazda mock veri yalnızca UI prototipi için kullanılabilir ve açıkça mock olarak işaretlenmelidir. Gerçek kullanıcı/veritabanı işlemi ekleme.

## Claude Code'a verilecek prompt

```text
Yalnızca FAZ-02-ui-ux-ve-tasarim-sistemi dosyasında tanımlanan FAZ-02 kapsamını uygula.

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
