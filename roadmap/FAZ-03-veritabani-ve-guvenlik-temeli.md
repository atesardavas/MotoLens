# FAZ-03 — Veritabanı ve güvenlik temeli

**Durum:** Bekliyor  
**Ön koşul:** FAZ-01  
**Kapsam:** Yalnızca bu faz. Sonraki faza ait geliştirmeyi başlatma.

## Amaç
Bu fazın amacı: veritabanı ve güvenlik temeli adımını kontrollü ve test edilebilir şekilde tamamlamak.

## Yapılacaklar
- [ ] Supabase projesini yerel ortamla bağlamak için gereken yapılandırmayı kur.
- [ ] `profiles`, `motorcycles`, `analyses`, `analysis_images` tablolarını migration ile oluştur.
- [ ] Foreign key (sahiplik için bileşik foreign key dahil), check constraint ve gerekli indeksleri ekle.
- [ ] Tüm kullanıcı verisi tabloları için RLS aç ve owner policy yaz; `analyses` ve `analysis_images` kullanıcıya salt okunur (K-01).
- [ ] Private Storage bucket ve sahiplik temelli erişim politikalarını tasarla.
- [ ] `.env.example` içine yalnızca değişken adlarını ekle.
- [ ] Migration ve policy değişikliklerini dokümante et.

## Üretilecek çıktılar
- Sıralı SQL migration dosyaları
- Supabase sunucu istemcisi yardımcıları (kullanıcı oturumlu ve yönetici ayrı modüllerde)
- RLS ve Storage policy açıklaması

## Kabul kriterleri
- [ ] RLS tüm kullanıcıya özel tablolarda etkindir.
- [ ] İki farklı kullanıcıyla çapraz erişim testleri başarısız (erişim reddedilir).
- [ ] Storage bucket private durumdadır.
- [ ] Supabase secret anahtarı istemci bundle veya public env içinde yoktur.
- [ ] Yeni ortam migration dosyalarıyla kurulabilir.

## 4 Temel İlke Kontrolü (bu faza özel)
Genel kurallar: `docs/DORT_TEMEL_ILKE.md` ve `.claude/rules/`. Çatışmada öncelik: Güvenlik → Performans → UX → Tasarım.

### (i) Güvenlik
- [ ] **Bu fazın ana odağı.** Tüm kullanıcı tablolarında RLS açık. `motorcycles` için `select/insert/update/delete` ayrı owner policy; `profiles` için `select/update`; `analyses` ve `analysis_images` için yalnızca `select`.
- [ ] Negatif test: kullanıcı publishable anahtar ve kendi oturumuyla **kendi** analizini ekleyemez, değiştiremez, silemez.
- [ ] Storage bucket private; storage policy kullanıcıyı `auth.uid()` ile eşleştirsin ve yalnızca okuma versin; doğrudan yükleme ve silme reddedilsin.
- [ ] İki test kullanıcısıyla çapraz erişim testleri (okuma, güncelleme, silme, dosya alma) reddedilsin.
- [ ] Supabase secret anahtarı yalnızca server-only modülde; istemci bundle'ında yok.

### (ii) Performans ve Hız
- [ ] `owner_id`, `created_at`, `status` gibi sık filtrelenen sütunlarda indeks oluştur.
- [ ] RLS policy ifadelerini basit tut (`auth.uid() = owner_id`); policy içinde ağır alt sorgu kullanma. İlişki tutarlılığını bileşik foreign key korusun.

### (iii) Kullanıcı Deneyimi (UX)
- [ ] Bu fazda kullanıcıya görünen ekran yok; yalnızca DB hata kodlarını kullanıcı dostu mesajlara çevirecek eşleme tablosunu hazırla.

### (iv) Front-End Tasarım Kalitesi
- [ ] Bu fazda arayüz değişikliği yapma; genel tasarım kuralları geçerli.

**Gizlilik:** Gerçek kullanıcı verisi, parola, API anahtarı veya gizli token'ı kodda, logda veya örnek dosyada tutma.

## Kapsam dışı / faza özel uyarı
Supabase şemasını migration ile yönet. Dashboard üzerinde elle yapılan ve koda yansımayan değişiklik bırakma. Policy davranışını en az iki test kullanıcısıyla doğrula.

## Claude Code'a verilecek prompt

```text
Yalnızca FAZ-03-veritabani-ve-guvenlik-temeli dosyasında tanımlanan FAZ-03 kapsamını uygula.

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
