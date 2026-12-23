# FAZ-07 — Yapay zekâ analiz servisi

**Durum:** Bekliyor  
**Ön koşul:** FAZ-06  
**Kapsam:** Yalnızca bu faz. Sonraki faza ait geliştirmeyi başlatma.

## Amaç
Bu fazın amacı: yapay zekâ analiz servisi adımını kontrollü ve test edilebilir şekilde tamamlamak.

## Yapılacaklar
- [ ] Görsel AI sağlayıcılarını kalite, fiyat, veri işleme ve Türkçe çıktı bakımından karşılaştır.
- [ ] Seçilen sağlayıcıyı `AIAnalysisProvider` arayüzü arkasında uygula.
- [ ] API key yalnızca sunucu ortam değişkeninde bulunmalı.
- [ ] Analiz oluşturma endpointinde oturum, sahiplik, dosya ve rate limit kontrolü yap.
- [ ] Prompt: yalnızca görünür bulgular; mekanik kesin hüküm yok; belirsizlik açık.
- [ ] AI JSON çıktısını `AI_ANALIZ_CIKTISI.md` şeması ile doğrula.
- [ ] AI işini `after()` ile çalıştır; süresi geçen `pending`/`processing` kaydını `failed` say (K-03, `docs/MIMARI_OZET.md` → Bölüm 4).
- [ ] Timeout, sağlayıcı hatası, geçersiz JSON ve tekrar deneme davranışını tanımla.
- [ ] İstek başına fotoğraf sayısı/token/maliyet sınırı koy.

- [ ] Taslak ekranındaki kapalı "Analizi başlat" düğmesini bağla (`src/components/analysis/photo-uploader.tsx`); en az bir fotoğraf koşulunu sunucuda da denetle.
- [ ] Fotoğraf silinirken analiz başlatılırsa dosyasız kayıt kalmasın. Bugün silme önce dosyaları, sonra kaydı siler (`deletePhoto`, T-14). Arada durum `pending` olursa `require_draft_analysis` kaydın silinmesini reddeder ve dosyası olmayan fotoğraf analize girer. Silme ile başlatmayı veritabanında sıraya koy veya başlatırken dosyaların varlığını denetle; ikisini aynı anda çalıştıran bir test yaz.

## Üretilecek çıktılar
- AI sağlayıcı adaptörü ve prompt şablonu
- Sunucu analiz endpointi
- Zod çıktı şeması
- AI hata/timeout testleri

## Kabul kriterleri
- [ ] Tarayıcı ağında AI API anahtarı görünmez.
- [ ] Kullanıcı yalnızca kendi motosiklet/analiz fotoğraflarını analiz ettirebilir.
- [ ] Geçersiz model yanıtı rapor olarak gösterilmez.
- [ ] Analiz başarısızsa kullanıcıya kontrollü hata ve tekrar deneme seçeneği sunulur.
- [ ] AI motor içi mekanik sağlık veya kesin ekspertiz iddiasında bulunmaz.

## 4 Temel İlke Kontrolü (bu faza özel)
Genel kurallar: `docs/DORT_TEMEL_ILKE.md` ve `.claude/rules/`. Çatışmada öncelik: Güvenlik → Performans → UX → Tasarım.

### (i) Güvenlik
- [ ] **Ana odak.** AI anahtarı yalnızca server-only modülde; tarayıcı ağında görünmez.
- [ ] Prompt injection: fotoğraftaki yazılar ve kullanıcı notları veri olarak gönderilir; sistem promptu ayrı.
- [ ] AI çıktısı Zod ile doğrulanır; geçersizse `completed` yazılmaz.
- [ ] Kullanıcı başına rate limit, istek başına fotoğraf/token sınırı ve günlük maliyet sınırı.
- [ ] Yalnızca kendi veya izinli fotoğraflar kullanılsın; sağlayıcının veri saklama ve yurt dışı aktarım koşulları yazılsın (K-05).
- [ ] Negatif testler: başka kullanıcının analizini başlatma, bozuk JSON, sınır dışı değer.

### (ii) Performans ve Hız
- [ ] **Ana odak.** Analiz isteği hemen durum kaydı döndürsün (≤ 1 sn); AI işlemi kullanıcıyı bekletmesin.
- [ ] Sağlayıcı çağrısında timeout ve sınırlı retry (artan bekleme); çift başlatmayı önleyen atomik durum geçişi (zorunlu). Ek idempotency anahtarı A-09 kararına göre.
- [ ] AI yanıt süresi ayrı ölçülüp kaydedilsin; sayfa metriklerine karıştırılmasın.

### (iii) Kullanıcı Deneyimi (UX)
- [ ] Bekleme ekranı tahmini süre ve adımları göstersin; kullanıcı sayfadan ayrılabilsin.
- [ ] Başarısız analizde anlaşılır hata ve “Tekrar dene” seçeneği.

### (iv) Front-End Tasarım Kalitesi
- [ ] Bu fazda yalnızca durum göstergesi bileşeni eklenir; mevcut tokenlar ve bileşenlerle tutarlı olsun.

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

- Tamamlanma tarihi: 
- Test sonucu: 
- Claude denetimi: Bekliyor
- 4 ilke raporu (Güvenlik / Performans / UX / Tasarım): 
- İlke çatışması ve seçilen çözüm: 
- Açık riskler:
