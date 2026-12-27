# FAZ-07 — Yapay zekâ analiz servisi

**Durum:** Tamamlandı  
**Ön koşul:** FAZ-06  
**Kapsam:** Yalnızca bu faz. Sonraki faza ait geliştirmeyi başlatma.

## Amaç
Bu fazın amacı: yapay zekâ analiz servisi adımını kontrollü ve test edilebilir şekilde tamamlamak.

## Yapılacaklar
- [x] Görsel AI sağlayıcılarını kalite, fiyat, veri işleme ve Türkçe çıktı bakımından karşılaştır. — **`docs/AI_DENEME_SONUCU.md`, K-39**
- [x] Seçilen sağlayıcıyı `AIAnalysisProvider` arayüzü arkasında uygula. — **`docs/AI_DENEME_SONUCU.md`, K-39**
- [x] API key yalnızca sunucu ortam değişkeninde bulunmalı. — **`docs/AI_DENEME_SONUCU.md`, K-39**
- [x] Analiz oluşturma endpointinde oturum, sahiplik, dosya ve rate limit kontrolü yap.
- [x] Prompt: yalnızca görünür bulgular; mekanik kesin hüküm yok; belirsizlik açık. — **`docs/AI_DENEME_SONUCU.md`, K-39**
- [x] AI JSON çıktısını `AI_ANALIZ_CIKTISI.md` şeması ile doğrula.
- [x] AI işini `after()` ile çalıştır; süresi geçen `pending`/`processing` kaydını `failed` say (K-03, `docs/MIMARI_OZET.md` → Bölüm 4).
- [x] Timeout, sağlayıcı hatası, geçersiz JSON ve tekrar deneme davranışını tanımla.
- [x] İstek başına fotoğraf sayısı/token/maliyet sınırı koy. — **`docs/AI_DENEME_SONUCU.md`, K-39**

- [x] Taslak ekranındaki kapalı "Analizi başlat" düğmesini bağla (`src/components/analysis/photo-uploader.tsx`); en az bir fotoğraf koşulunu sunucuda da denetle.
- [x] Fotoğraf silinirken analiz başlatılırsa dosyasız kayıt kalmasın. Bugün silme önce dosyaları, sonra kaydı siler (`deletePhoto`, T-14). Arada durum `pending` olursa `require_draft_analysis` kaydın silinmesini reddeder ve dosyası olmayan fotoğraf analize girer. Silme ile başlatmayı veritabanında sıraya koy veya başlatırken dosyaların varlığını denetle; ikisini aynı anda çalıştıran bir test yaz.

## Üretilecek çıktılar
- AI sağlayıcı adaptörü ve prompt şablonu
- Sunucu analiz endpointi
- Zod çıktı şeması
- AI hata/timeout testleri

## Kabul kriterleri
- [x] Tarayıcı ağında AI API anahtarı görünmez. — **`docs/AI_DENEME_SONUCU.md`, K-39**
- [x] Kullanıcı yalnızca kendi motosiklet/analiz fotoğraflarını analiz ettirebilir.
- [x] Geçersiz model yanıtı rapor olarak gösterilmez.
- [x] Analiz başarısızsa kullanıcıya kontrollü hata ve tekrar deneme seçeneği sunulur.
- [x] AI motor içi mekanik sağlık veya kesin ekspertiz iddiasında bulunmaz. — **`docs/AI_DENEME_SONUCU.md`, K-39**

## 4 Temel İlke Kontrolü (bu faza özel)
Genel kurallar: `docs/DORT_TEMEL_ILKE.md` ve `.claude/rules/`. Çatışmada öncelik: Güvenlik → Performans → UX → Tasarım.

### (i) Güvenlik
- [x] **Ana odak.** AI anahtarı yalnızca server-only modülde; tarayıcı ağında görünmez. — **`docs/AI_DENEME_SONUCU.md`, K-39**
- [x] Prompt injection: fotoğraftaki yazılar ve kullanıcı notları veri olarak gönderilir; sistem promptu ayrı. — **`docs/AI_DENEME_SONUCU.md`, K-39**
- [x] AI çıktısı Zod ile doğrulanır; geçersizse `completed` yazılmaz.
- [x] Kullanıcı başına rate limit, istek başına fotoğraf/token sınırı ve günlük maliyet sınırı. — **bütçe 0; ücretsiz katman, günde 10 analiz (K-39)**
- [ ] Yalnızca kendi veya izinli fotoğraflar kullanılsın; sağlayıcının veri saklama ve yurt dışı aktarım koşulları yazılsın (K-05). — **saklama süresi ve koşullar doğrulanmadı; kullanıcı riski kabul etti, bkz. "Açık riskler"**
- [x] Negatif testler: başka kullanıcının analizini başlatma, bozuk JSON, sınır dışı değer.

### (ii) Performans ve Hız
- [x] **Ana odak.** Analiz isteği hemen durum kaydı döndürsün (≤ 1 sn); AI işlemi kullanıcıyı bekletmesin.
- [x] Sağlayıcı çağrısında timeout ve sınırlı retry (artan bekleme); çift başlatmayı önleyen atomik durum geçişi (zorunlu). Ek idempotency anahtarı A-09 kararına göre.
- [x] AI yanıt süresi ayrı ölçülüp kaydedilsin; sayfa metriklerine karıştırılmasın. — **`docs/AI_DENEME_SONUCU.md`, K-39**

### (iii) Kullanıcı Deneyimi (UX)
- [x] Bekleme ekranı tahmini süre ve adımları göstersin; kullanıcı sayfadan ayrılabilsin.
- [x] Başarısız analizde anlaşılır hata ve “Tekrar dene” seçeneği.

### (iv) Front-End Tasarım Kalitesi
- [x] Bu fazda yalnızca durum göstergesi bileşeni eklenir; mevcut tokenlar ve bileşenlerle tutarlı olsun.

**Gizlilik:** Gerçek kullanıcı verisi, parola, API anahtarı veya gizli token'ı kodda, logda veya örnek dosyada tutma.

## Kapsam dışı / faza özel uyarı
Önce küçük bir sağlayıcı prototipi ve maliyet/kalite kıyaslaması yap. Model adını varsayma. API çağrısını server-side tut; AI çıktısını asla güvenilir talimat veya HTML kabul etme.

## Claude Code'a verilecek prompt

```text
Yalnızca FAZ-07-yapay-zeka-analiz-servisi dosyasında tanımlanan FAZ-07 kapsamını uygula.

Önce aktif faz dosyasını ve `ROADMAP.md` içindeki bağımlılıklarını oku. `PROJE_BILGISI.md` ve `TEKNOLOJI_KARARLARI.md` dosyalarına yalnızca bu faz için gereken kararları doğrulamak üzere başvur. `.claude/rules/` kuralları otomatik uygulanır; tüm roadmap dosyalarını veya önceki sohbetleri tekrar bağlama yükleme.

Mevcut dosyaları, git durumunu ve kullanıcı değişikliklerini incele. Ön koşul eksikse durup nedeni açıkla. Sadece aktif fazın görevlerini yap; kapsamı genişletme ve sonraki fazın koduna geçme. Belirsiz kararı varsayım olarak işaretle.

Uygun testleri çalıştır; çalıştırılmayan testi başarılı gösterme. Mevcutsa `lint`, `typecheck`, test ve `build` komutlarını kullan; eksik script uydurma.

Faz dosyasındaki “4 Temel İlke Kontrolü” maddelerini (Güvenlik, Performans, UX, Front-End Tasarım) görevin parçası say.

Sonuçta değişen dosyaları, çalıştırılan komutların gerçek çıktılarını, kabul kriterlerine ait kanıtları, her ilke için “karşılandı / kısmen / uygulanmadı + kanıt” içeren 4 ilke raporunu ve açık riskleri raporla. Kanıtlanmayan checkbox'ı işaretleme ve fazı kendiliğinden kapatma.
```

## Faz sonu notu

- Tamamlanma tarihi: 27.12.2026
- PR: https://github.com/atesardavas/MotoLens/pull/9
- Dal: `faz-07`
- Test sonucu (yerel Supabase): `lint`, `format:check`, `typecheck`, `build` geçti; Vitest 226/226, veritabanı testleri 124/124, Playwright 141/141; `npm audit` 0 bulgu; tarayıcı dosyalarında sır taraması 0 dosya. Otomatik testler sahte sağlayıcı ve sahte Gemini yanıtları kullanır.
- Gerçek AI: tarayıcıdan üç analiz tamamlandı, 2,3–3,2 sn (`docs/AI_DENEME_SONUCU.md`).
- Claude denetimi: Ayrı oturum, `940e980`: `GEÇİŞE HAZIR`, kabul edilen riskle (K-05 maddesi)
- Kanıtlar:
  - Yalnızca kendi analizi, çift başlatma, günlük sınır, zaman aşımı, bozuk JSON, geç gelen sonuç, takılan kayıt: `tests/db/analysis.test.ts`
  - Silme ile başlatma aynı anda: aynı dosyada 4 test. Düzeltme geçici olarak kaldırılınca dördü de başarısız oldu.
  - Şema, prompt, Gemini isteği, yeniden deneme ve süre ilişkisi: `tests/unit/analysis-ai.test.ts`
  - Ekran akışı, neden yazan hata ve "Tekrar dene": `tests/e2e/analiz.spec.ts`
- 4 ilke raporu (Güvenlik / Performans / UX / Tasarım):
  - Güvenlik: karşılandı — olumsuz testler, sunucuda kalan anahtar, veri olarak gönderilen kullanıcı bilgisi; talimat içeren bir fotoğrafa uyulmadı (tek deneme).
  - Performans: karşılandı — başlatma 25–74 ms, taslak sayfası Lighthouse 99–100, JS 166,8 KB (yerel). Yayında ölçülmedi.
  - UX: karşılandı — adımlar, üst süre, sayfadan ayrılma, neden ve "Tekrar dene".
  - Tasarım: karşılandı — yeni token ve temel bileşen yok; 360/768/1280 görüntüleri güncellendi.
- İlke çatışması ve seçilen çözüm: Dosya silinemezse analiz, kullanıcı silmeyi tamamlayana kadar başlamaz (Güvenlik > UX); ekran ne yapılacağını yazar.
- Migration: `20261227223100_start_analysis.sql` 27.12.2026'da buluttaki Supabase'e uygulandı. Fonksiyon metni dosyayla aynı, yalnızca sunucu çağırabiliyor; dosya adı buluttaki sürümle eşitlendi (önceki adı `20261223150000`).
- Açık riskler:
  - **Kabul edilen risk (K-05):** Google ücretsiz katmanının saklama süresi ve kullanım koşulları doğrulanmadı. Kullanıcı riski kabul etti; uygulamayı yalnızca kendisi, kendi fotoğraflarıyla kullanacak. Uygulama başkalarına açılmadan önce tamamlanmalıdır.
  - AI az sayıda ve belirgin hasarlı fotoğrafla denendi. Temiz motosiklette yanlış bulgu denenmedi.
  - Ücretsiz katmanda gönderilenleri Google çalışanları inceleyebilir; ekranda yazar. Uygulama başkalarına açılırsa ücretli katman gerekir (K-39).
  - Google yoğunken `503` verebilir; kullanıcı "Tekrar dene" görür.
  - Tamamlanan analizin raporu FAZ-08'e kadar gösterilmez; ekranda yazar. Panel ve geçmiş hâlâ örnek veridir.
  - JS payı 3,2 KB kaldı (FAZ-08 için).
