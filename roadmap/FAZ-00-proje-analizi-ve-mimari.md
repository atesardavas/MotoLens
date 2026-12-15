# FAZ-00 — Proje analizi ve mimari

**Durum:** Bekliyor  
**Ön koşul:** Yok  
**Kapsam:** Yalnızca bu faz. Sonraki faza ait geliştirmeyi başlatma.

## Amaç
Bu fazın amacı: proje analizi ve mimari adımını kontrollü ve test edilebilir şekilde tamamlamak.

## Yapılacaklar
- [ ] Ürün kapsamını `PROJE_BILGISI.md` ile tutarlı hale getir.
- [ ] MVP kullanıcı akışını ve ekran listesini çıkar.
- [ ] Next.js / Supabase / AI adaptörü mimarisini doğrula; gerekirse karar kaydı aç.
- [ ] Veri modeli taslağını, erişim sınırlarını ve temel tehditleri gözden geçir.
- [ ] Belirsiz kararları “açık karar” olarak kaydet; uydurma gereksinim ekleme.

## Üretilecek çıktılar
- `docs/` altında kısa mimari özeti ve karar kayıtları
- Ekran/route listesi ve kullanıcı akışı
- Güncellenmiş veri modeli veya açık karar listesi

## Kabul kriterleri
- [ ] MVP ve MVP dışı işler net biçimde ayrılmıştır.
- [ ] Her temel kullanıcı akışının başlangıcı ve sonucu tanımlıdır.
- [ ] Güvenlik sınırları ve AI analizinin kısıtları yazılıdır.
- [ ] FAZ-01 için teknik engel kalmamıştır.

## 4 Temel İlke Kontrolü (bu faza özel)
Genel kurallar: `docs/DORT_TEMEL_ILKE.md` ve `.claude/rules/`. Çatışmada öncelik: Güvenlik → Performans → UX → Tasarım.

### (i) Güvenlik
- [ ] Varlıkları (fotoğraf, rapor, profil) ve tehditleri (çapraz erişim, sır sızıntısı, kötü niyetli dosya, prompt injection, maliyet kötüye kullanımı) içeren kısa bir tehdit modeli yaz.
- [ ] Her route/akış için kimin erişebileceğini (oturumsuz / sahibi) tablo halinde belirle.
- [ ] Rate limit ve AI maliyet sınırı için başlangıç değerlerini açık karar olarak kaydet.

### (ii) Performans ve Hız
- [ ] `docs/DORT_TEMEL_ILKE.md` Bölüm 3'teki bütçeleri onayla veya gerekçeli olarak değiştir.
- [ ] Hangi sayfaların sunucuda, hangilerinin istemcide etkileşimli olacağını ekran listesinde işaretle.
- [ ] AI analizinin asenkron durum modeli (`pending → processing → completed | failed`) mimariye yazılsın.

### (iii) Kullanıcı Deneyimi (UX)
- [ ] Her MVP akışının (kayıt, yeni analiz, rapor, geçmiş, silme) başlangıç–bitiş adımlarını ve hata dallarını çıkar.
- [ ] Hedef kullanıcının (ilk kez motosiklet alan) en çok kafasının karışacağı 3 noktayı ve çözümünü yaz.

### (iv) Front-End Tasarım Kalitesi
- [ ] Ekran/route listesinde her ekranın birincil eylemini belirle.
- [ ] Özgün görsel yön için 3 anahtar kelime seç (örn. “güvenilir, sade, teknik”) ve AutoLens'ten farklılaşma notunu yaz.

**Gizlilik:** Gerçek kullanıcı verisi, parola, API anahtarı veya gizli token'ı kodda, logda veya örnek dosyada tutma.

## Kapsam dışı / faza özel uyarı
Henüz uygulama kodu yazma. Var olan Markdown belgelerini incele; çelişkileri düzelt ve yalnızca gerekli mimari/analiz belgelerini oluştur.

## Claude Code'a verilecek prompt

```text
Yalnızca FAZ-00-proje-analizi-ve-mimari dosyasında tanımlanan FAZ-00 kapsamını uygula.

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
