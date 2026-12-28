# FAZ-11 — Yayınlama ve PWA

**Durum:** Bekliyor  
**Ön koşul:** FAZ-10  
**Kapsam:** Yalnızca bu faz. Sonraki faza ait geliştirmeyi başlatma.

> **Ödev kapsamı (K-38):** Bu fazın hangi işlerinin ödevden sonraya kaldığı `docs/ODEV_PLANI.md` içindedir. Ertelenen madde fazın kapanmasını engellemez; faz sonu notuna "ertelendi" yazılır.

## Amaç
Bu fazın amacı: yayınlama ve pwa adımını kontrollü ve test edilebilir şekilde tamamlamak.

## Yapılacaklar
- [ ] FAZ-01'deki deneme yayınının Vercel projesini üretime göre yapılandır.
- [ ] Üretim ve geliştirme env değişkenlerini ayır.
- [ ] Supabase redirect URL, Auth e-posta (A-17 kararına göre) ve storage ayarlarını üretime göre yapılandır.
- [ ] **Ertelenen kullanıcı adımları (22.12.2026, FAZ-04'ten; faz başında kullanıcıya hatırlat):** ayrıntı `docs/KIMLIK_DOGRULAMA.md` Bölüm 3.
  - [ ] Supabase Site URL ve Email ayarları (doğrulama zorunlu, en az 8 karakter, güvenli şifre değişikliği)
  - [ ] Özel e-posta servisi (SMTP), sonra iki e-posta şablonu
  - [ ] Vercel'de `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`
  - [ ] Yayında kayıt, doğrulama, giriş ve şifre sıfırlama denemesi
- [ ] **FAZ-06'dan taşındı (kullanıcı kararı, 23.12.2026):** Gerçek telefonda kamera ve galeriden fotoğraf seçip yüklemeyi dene. HTTPS'li yayın gerekir; yerel IP adresinde çalışmaz.
- [ ] **FAZ-10'dan (kullanıcı onayı ister, K-46):** `20261228020000_start_analysis_rejects_deleting.sql` migration'ını buluttaki Supabase'e uygula; dosya adını buluttaki sürümle eşitle. Uygulanana kadar yayında yalnızca servis denetler (K-52).
- [ ] **FAZ-10'dan (isteğe bağlı, kullanıcı onayı ister):** Buluttaki `public.rls_auto_enable()` fonksiyonunun tanımını oku; API rollerinin çağırma iznini kaldır (`docs/TEST_RAPORU.md` Bölüm 3).
- [ ] FAZ-10 denetimi (P2, isteğe bağlı): `tests/slow-supabase.ts` `profiles` sorgusunu da geciktirsin ve `yavas-veritabani.spec.ts` `/profil` sayfasını da denesin.
- [ ] FAZ-10 denetimi (P2, isteğe bağlı): `js-butcesi.spec.ts` taslak, motosiklet ayrıntı, düzenleme ve `/dogrulama-gonder` sayfalarını da ölçsün; açılan son adresi denetlesin.
- [ ] Yayında LCP ölç: veritabanı uzaktayken de başlık hemen görünmeli (K-53).
- [ ] Domain, HTTPS, hata izleme ve temel log yaklaşımını belirle.
- [ ] PWA manifest ve uygun ikonları ekle; servis worker önbelleğini dikkatli tasarla.
- [ ] Kullanıcıya özel raporları ve API yanıtlarını herkese açık cache etme.
- [ ] Üretim smoke testleri ve rollback notları yaz.
- [ ] KVKK/gizlilik/aydınlatma ve veri silme süreçlerini yayın öncesi uzman kontrolüne sun; görüş alınmadan gerçek kullanıcı kabul etme (K-05).

## Üretilecek çıktılar
- Yayınlama talimatı
- PWA manifest ve ikon varlıkları
- Üretim kontrol listesi ve rollback notu

## Kabul kriterleri
- [ ] Uygulama HTTPS üzerinden açılır.
- [ ] Gizli anahtarlar yalnızca server env içinde bulunur.
- [ ] Kullanıcıya özel veri public cache'e düşmez.
- [ ] Mobil tarayıcıda temel akışlar ve fotoğraf seçimi test edilir.
- [ ] Yayın öncesi gizlilik ve veri işleme metinleri gözden geçirilmiştir.

## 4 Temel İlke Kontrolü (bu faza özel)
Genel kurallar: `docs/DORT_TEMEL_ILKE.md` ve `.claude/rules/`. Çatışmada öncelik: Güvenlik → Performans → UX → Tasarım.

### (i) Güvenlik
- [ ] **Ana odak.** Üretim ve geliştirme env'leri ayrı; sırlar yalnızca server env'de.
- [ ] HTTPS, HSTS ve CSP üretimde doğrulansın; Supabase redirect URL'leri yalnızca gerçek alan adları.
- [ ] Service worker kullanıcıya özel yanıtları ve rapor/fotoğrafları cache'lemesin.
- [ ] KVKK metinleri ve veri silme süreci yayın öncesi gözden geçirilsin.

### (ii) Performans ve Hız
- [ ] Statik varlıklar uzun süreli cache; kullanıcı verisi cache dışı.
- [ ] Üretim ortamında Lighthouse ölçümü tekrar alınsın.

### (iii) Kullanıcı Deneyimi (UX)
- [ ] PWA kurulum deneyimi sade; çevrimdışı durumda anlaşılır mesaj.
- [ ] Üretimde temel akış smoke testi (mobil + masaüstü).

### (iv) Front-End Tasarım Kalitesi
- [ ] PWA ikonları ve manifest renkleri tasarım tokenlarıyla uyumlu; özgün logo.
- [ ] Açılış (splash) ve tema rengi tutarlı.

**Gizlilik:** Gerçek kullanıcı verisi, parola, API anahtarı veya gizli token'ı kodda, logda veya örnek dosyada tutma.

## Kapsam dışı / faza özel uyarı
Kullanıcı adına ücretli servis satın alma veya domain kaydı yapma. Önce staging ortamı ve smoke test; üretime geçişi açıkça belgeleyerek gerçekleştir.

## Claude Code'a verilecek prompt

```text
Yalnızca FAZ-11-yayinlama-ve-pwa dosyasında tanımlanan FAZ-11 kapsamını uygula.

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
