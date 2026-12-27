# FAZ-07 — Yapay zekâ analiz servisi

**Durum:** Devam ediyor  
**Ön koşul:** FAZ-06  
**Kapsam:** Yalnızca bu faz. Sonraki faza ait geliştirmeyi başlatma.

## Amaç
Bu fazın amacı: yapay zekâ analiz servisi adımını kontrollü ve test edilebilir şekilde tamamlamak.

## Yapılacaklar
- [ ] Görsel AI sağlayıcılarını kalite, fiyat, veri işleme ve Türkçe çıktı bakımından karşılaştır. — **fiyat ve veri işleme yazıldı; kalite ve Türkçe çıktı KANIT YOK**
- [ ] Seçilen sağlayıcıyı `AIAnalysisProvider` arayüzü arkasında uygula. — **Gemini gerçek istekle yanıt verdi (27.12.2026); motosiklet fotoğrafıyla denenecek**
- [ ] API key yalnızca sunucu ortam değişkeninde bulunmalı. — **henüz anahtar yok**
- [x] Analiz oluşturma endpointinde oturum, sahiplik, dosya ve rate limit kontrolü yap.
- [ ] Prompt: yalnızca görünür bulgular; mekanik kesin hüküm yok; belirsizlik açık. — **yazıldı; gerçek AI üzerindeki etkisi KANIT YOK**
- [x] AI JSON çıktısını `AI_ANALIZ_CIKTISI.md` şeması ile doğrula.
- [x] AI işini `after()` ile çalıştır; süresi geçen `pending`/`processing` kaydını `failed` say (K-03, `docs/MIMARI_OZET.md` → Bölüm 4).
- [x] Timeout, sağlayıcı hatası, geçersiz JSON ve tekrar deneme davranışını tanımla.
- [ ] İstek başına fotoğraf sayısı/token/maliyet sınırı koy. — **fotoğraf ve token sınırı var; bütçe 0 (K-39); ücretsiz sınır gerçek istekle denenmedi**

- [x] Taslak ekranındaki kapalı "Analizi başlat" düğmesini bağla (`src/components/analysis/photo-uploader.tsx`); en az bir fotoğraf koşulunu sunucuda da denetle.
- [x] Fotoğraf silinirken analiz başlatılırsa dosyasız kayıt kalmasın. Bugün silme önce dosyaları, sonra kaydı siler (`deletePhoto`, T-14). Arada durum `pending` olursa `require_draft_analysis` kaydın silinmesini reddeder ve dosyası olmayan fotoğraf analize girer. Silme ile başlatmayı veritabanında sıraya koy veya başlatırken dosyaların varlığını denetle; ikisini aynı anda çalıştıran bir test yaz.

## Üretilecek çıktılar
- AI sağlayıcı adaptörü ve prompt şablonu
- Sunucu analiz endpointi
- Zod çıktı şeması
- AI hata/timeout testleri

## Kabul kriterleri
- [ ] Tarayıcı ağında AI API anahtarı görünmez. — **henüz anahtar yok; sır taraması 0 dosya**
- [x] Kullanıcı yalnızca kendi motosiklet/analiz fotoğraflarını analiz ettirebilir.
- [x] Geçersiz model yanıtı rapor olarak gösterilmez.
- [x] Analiz başarısızsa kullanıcıya kontrollü hata ve tekrar deneme seçeneği sunulur.
- [ ] AI motor içi mekanik sağlık veya kesin ekspertiz iddiasında bulunmaz. — **prompt ve sabit liste var; gerçek çıktı KANIT YOK**

## 4 Temel İlke Kontrolü (bu faza özel)
Genel kurallar: `docs/DORT_TEMEL_ILKE.md` ve `.claude/rules/`. Çatışmada öncelik: Güvenlik → Performans → UX → Tasarım.

### (i) Güvenlik
- [ ] **Ana odak.** AI anahtarı yalnızca server-only modülde; tarayıcı ağında görünmez. — **henüz anahtar yok**
- [ ] Prompt injection: fotoğraftaki yazılar ve kullanıcı notları veri olarak gönderilir; sistem promptu ayrı. — **not için test var; fotoğraftaki yazı gerçek AI ile denenmedi**
- [x] AI çıktısı Zod ile doğrulanır; geçersizse `completed` yazılmaz.
- [ ] Kullanıcı başına rate limit, istek başına fotoğraf/token sınırı ve günlük maliyet sınırı. — **bütçe 0 (K-39); ücretsiz sınır gerçek istekle denenmedi**
- [ ] Yalnızca kendi veya izinli fotoğraflar kullanılsın; sağlayıcının veri saklama ve yurt dışı aktarım koşulları yazılsın (K-05). — **sağlayıcı seçilince kesinleşir; karşılaştırma yazıldı**
- [x] Negatif testler: başka kullanıcının analizini başlatma, bozuk JSON, sınır dışı değer.

### (ii) Performans ve Hız
- [x] **Ana odak.** Analiz isteği hemen durum kaydı döndürsün (≤ 1 sn); AI işlemi kullanıcıyı bekletmesin.
- [x] Sağlayıcı çağrısında timeout ve sınırlı retry (artan bekleme); çift başlatmayı önleyen atomik durum geçişi (zorunlu). Ek idempotency anahtarı A-09 kararına göre.
- [ ] AI yanıt süresi ayrı ölçülüp kaydedilsin; sayfa metriklerine karıştırılmasın. — **`ai_duration_ms` kaydediliyor; gerçek süre ölçülmedi**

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

- Tamamlanma tarihi: – (faz sürüyor)
- Dal: `faz-07`; kod `71333d6` – `0c7ec85`
- Test sonucu (`0c7ec85`, yerel Supabase): `lint`, `format:check`, `typecheck`, `build` geçti; Vitest 219/219, veritabanı testleri 124/124, Playwright 141/141; veritabanı tipleri şemayla aynı; `npm audit` 0 bulgu; tarayıcı dosyalarında sır taraması 0 dosya. FAZ-06 denetiminde kararsız davranan `hesap.spec.ts` testi bu koşuda geçti.
- Gemini eklendikten sonra yeniden: Vitest 226/226, veritabanı 124/124, Playwright 141/141 (sahte sağlayıcı ve sahte Gemini yanıtlarıyla).
- Claude denetimi: Bekliyor. Gerçek sağlayıcı bağlanmadan denetime hazır değildir.
- Kanıtlar:
  - Yalnızca kendi analizi, çift başlatma, günlük sınır, zaman aşımı, bozuk JSON, geç gelen sonuç, takılan kayıt: `tests/db/analysis.test.ts`
  - Silme ile başlatma aynı anda: aynı dosyada 4 test. Düzeltme geçici olarak kaldırılınca dördü de başarısız oldu.
  - Şema, prompt, yeniden deneme ve süre ilişkisi: `tests/unit/analysis-ai.test.ts`
  - Ekran akışı, neden yazan hata ve "Tekrar dene": `tests/e2e/analiz.spec.ts`
- 4 ilke raporu (Güvenlik / Performans / UX / Tasarım):
  - Güvenlik: kısmen — başlatma ve durum sorgusu korumalı ve olumsuz testli; anahtar, gerçek maliyet ve fotoğraftaki talimat denenmedi.
  - Performans: kısmen — başlatma 25–74 ms, taslak sayfası Lighthouse 99–100, JS 166,8 KB (yerel). Gerçek AI süresi KANIT YOK.
  - UX: karşılandı — adımlar, üst süre, sayfadan ayrılma, neden ve "Tekrar dene" (sahte sağlayıcıyla).
  - Tasarım: karşılandı — yeni token ve temel bileşen yok; 360/768/1280 görüntüleri güncellendi.
- İlke çatışması ve seçilen çözüm: Dosya silinemezse analiz, kullanıcı silmeyi tamamlayana kadar başlamaz (Güvenlik > UX); ekran ne yapılacağını yazar.
- Açık riskler:
  - Deneme fotoğrafları (A-16) kullanıcıyı bekliyor. Google'ın ücretsiz modelleri yoğunlukta `503` verebilir. Anahtar yokken "Analizi başlat" kapalıdır.
  - Gemini'nin ücretsiz sınırı ve kalitesi KANIT YOK; sınır sayısı forumdan alındı.
  - Yeni migration buluta uygulanmadı. Kod `main`'e birleşmeden önce uygulanmalıdır; yoksa buluttaki veritabanıyla fotoğraf silme ve analiz başlatma hata verir.
  - Tamamlanan analizin raporu FAZ-08'e kadar gösterilmez; ekranda yazar. Panel ve geçmiş hâlâ örnek veridir.
  - JS payı 3,2 KB kaldı (FAZ-08 için).
