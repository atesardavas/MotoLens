# FAZ-00 — Proje analizi ve mimari

**Durum:** Tamamlandı (21.12.2026)  
**Ön koşul:** Yok  
**Kapsam:** Yalnızca bu faz. Sonraki faza ait geliştirmeyi başlatma.

## Amaç
Bu fazın amacı: proje analizi ve mimari adımını kontrollü ve test edilebilir şekilde tamamlamak.

## Yapılacaklar
- [x] Ürün kapsamını `PROJE_BILGISI.md` ile tutarlı hale getir. → Kanıt: `PROJE_BILGISI.md` Bölüm 5 ve 8, `docs/MIMARI_OZET.md` Bölüm 1
- [x] MVP kullanıcı akışını ve ekran listesini çıkar. → Kanıt: `docs/EKRANLAR_VE_AKISLAR.md` Bölüm 1–2
- [x] Next.js / Supabase / AI adaptörü mimarisini doğrula; gerekirse karar kaydı aç. → Kanıt: `docs/MIMARI_OZET.md` Bölüm 2–3, `docs/KARAR_KAYITLARI.md` K-01–K-07
- [x] Veri modeli taslağını, erişim sınırlarını ve temel tehditleri gözden geçir. → Kanıt: `VERI_MODELI_TASLAGI.md`, `docs/TEHDIT_MODELI.md`
- [x] Belirsiz kararları “açık karar” olarak kaydet; uydurma gereksinim ekleme. → Kanıt: `docs/ACIK_KARARLAR.md`

## Üretilecek çıktılar
- `docs/` altında kısa mimari özeti ve karar kayıtları
- Ekran/route listesi ve kullanıcı akışı
- Güncellenmiş veri modeli veya açık karar listesi

## Kabul kriterleri
- [x] MVP ve MVP dışı işler net biçimde ayrılmıştır. → Kanıt: `docs/MIMARI_OZET.md` Bölüm 1
- [x] Her temel kullanıcı akışının başlangıcı ve sonucu tanımlıdır. → Kanıt: `docs/EKRANLAR_VE_AKISLAR.md` Bölüm 2, her akışta Başlangıç → Sonuç
- [x] Güvenlik sınırları ve AI analizinin kısıtları yazılıdır. → Kanıt: `docs/TEHDIT_MODELI.md`, `docs/MIMARI_OZET.md` Bölüm 6
- [x] FAZ-01 için teknik engel kalmamıştır. → Kanıt: `docs/MIMARI_OZET.md` Bölüm 8 (kayıt kontrolü; gerçek kurulum FAZ-01'de)

## 4 Temel İlke Kontrolü (bu faza özel)
Genel kurallar: `docs/DORT_TEMEL_ILKE.md` ve `.claude/rules/`. Çatışmada öncelik: Güvenlik → Performans → UX → Tasarım.

### (i) Güvenlik
- [x] Varlıkları (fotoğraf, rapor, profil) ve tehditleri (çapraz erişim, sır sızıntısı, kötü niyetli dosya, prompt injection, maliyet kötüye kullanımı) içeren kısa bir tehdit modeli yaz. → Kanıt: `docs/TEHDIT_MODELI.md` Bölüm 1–2
- [x] Her route/akış için kimin erişebileceğini (oturumsuz / sahibi) tablo halinde belirle. → Kanıt: `docs/TEHDIT_MODELI.md` Bölüm 3–4
- [x] Rate limit ve AI maliyet sınırı için başlangıç değerlerini açık karar olarak kaydet. → Kanıt: `docs/ACIK_KARARLAR.md` A-19

### (ii) Performans ve Hız
- [x] `docs/DORT_TEMEL_ILKE.md` Bölüm 3'teki bütçeleri onayla veya gerekçeli olarak değiştir. → Kanıt: `docs/MIMARI_OZET.md` Bölüm 7
- [x] Hangi sayfaların sunucuda, hangilerinin istemcide etkileşimli olacağını ekran listesinde işaretle. → Kanıt: `docs/EKRANLAR_VE_AKISLAR.md` Bölüm 1
- [x] AI analizinin asenkron durum modeli (`pending → processing → completed | failed`) mimariye yazılsın. → Kanıt: `docs/MIMARI_OZET.md` Bölüm 4 (`draft` eklendi)

### (iii) Kullanıcı Deneyimi (UX)
- [x] Her MVP akışının (kayıt, yeni analiz, rapor, geçmiş, silme) başlangıç–bitiş adımlarını ve hata dallarını çıkar. → Kanıt: `docs/EKRANLAR_VE_AKISLAR.md` Bölüm 2
- [x] Hedef kullanıcının (ilk kez motosiklet alan) en çok kafasının karışacağı 3 noktayı ve çözümünü yaz. → Kanıt: `docs/EKRANLAR_VE_AKISLAR.md` Bölüm 3

### (iv) Front-End Tasarım Kalitesi
- [x] Ekran/route listesinde her ekranın birincil eylemini belirle. → Kanıt: `docs/EKRANLAR_VE_AKISLAR.md` Bölüm 1
- [x] Özgün görsel yön için 3 anahtar kelime seç (örn. “güvenilir, sade, teknik”) ve AutoLens'ten farklılaşma notunu yaz. → Kanıt: `docs/EKRANLAR_VE_AKISLAR.md` Bölüm 4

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

- Tamamlanma tarihi: 21.12.2026
- Birleştirme: PR 2 ile `main`'e alındı (https://github.com/atesardavas/MotoLens/pull/2), merge commit `a46ab24`
- Dal: `claude/vigilant-hawking-qazmt8` (oturum ortamının zorunlu dalı; `faz-00` yerine)
- Test sonucu: Uygulama kodu olmadığı için `lint`, `typecheck`, `test` ve `build` çalıştırılmadı. Yalnızca belge tutarlılık taramaları yapıldı.
- Claude denetimi: İlk denetimin düzeltmeleri 21.12.2026'da yapıldı (ayrıntı: `docs/DEGISIKLIK_KAYDI.md`); ikinci denetim ayrı oturumda `b342285` commit'i için **`GEÇİŞE HAZIR`** kararı verdi.
- 4 ilke raporu (Güvenlik / Performans / UX / Tasarım):
  - Güvenlik: karşılandı (belge düzeyinde) — `docs/TEHDIT_MODELI.md`. Negatif testler ilgili fazlarda.
  - Performans: karşılandı (belge düzeyinde) — `docs/MIMARI_OZET.md` Bölüm 4 ve 7. Ölçüm yok; ölçülecek uygulama yok.
  - UX: karşılandı (belge düzeyinde) — `docs/EKRANLAR_VE_AKISLAR.md` Bölüm 2–3. Kafa karışıklığı noktaları varsayımdır.
  - Tasarım: karşılandı (belge düzeyinde) — `docs/EKRANLAR_VE_AKISLAR.md` Bölüm 1 ve 4.
- İlke çatışması ve seçilen çözüm: Güvenlik–Performans. Özel fotoğrafta `next/image` optimizasyonu kapatıldı; hız, sunucuda üretilen küçük önizlemeyle sağlanacak.
- Açık riskler: `FAZ-DURUMU.md` → "Açık riskler"; bekleyen kararlar `docs/ACIK_KARARLAR.md`
