# FAZ-03 — Veritabanı ve güvenlik temeli

**Durum:** Tamamlandı (22.12.2026)  
**Ön koşul:** FAZ-01  
**Kapsam:** Yalnızca bu faz. Sonraki faza ait geliştirmeyi başlatma.

## Amaç
Bu fazın amacı: veritabanı ve güvenlik temeli adımını kontrollü ve test edilebilir şekilde tamamlamak.

## Yapılacaklar
- [x] Supabase projesini yerel ortamla bağlamak için gereken yapılandırmayı kur. → Kanıt: `supabase/config.jsonc`, `npm run db:start`. Buluttaki projeye de uygulandı (Faz sonu notu)
- [x] `profiles`, `motorcycles`, `analyses`, `analysis_images` tablolarını migration ile oluştur. → Kanıt: `20261222003548_tables.sql`
- [x] Foreign key (sahiplik için bileşik foreign key dahil), check constraint ve gerekli indeksleri ekle. → Kanıt: Aynı dosya; `tests/db/rules.test.ts`
- [x] Tüm kullanıcı verisi tabloları için RLS aç ve owner policy yaz; `analyses` ve `analysis_images` kullanıcıya salt okunur (K-01). → Kanıt: `20261222003609_row_level_security.sql`
- [x] Private Storage bucket ve sahiplik temelli erişim politikalarını tasarla. → Kanıt: `20261222003736_storage.sql`
- [x] `.env.example` içine yalnızca değişken adlarını ekle. → Kanıt: `.env.example`
- [x] Migration ve policy değişikliklerini dokümante et. → Kanıt: `docs/VERITABANI.md`

## Üretilecek çıktılar
- Sıralı SQL migration dosyaları
- Supabase sunucu istemcisi yardımcıları (kullanıcı oturumlu ve yönetici ayrı modüllerde)
- RLS ve Storage policy açıklaması

## Kabul kriterleri
- [x] RLS tüm kullanıcıya özel tablolarda etkindir. → Kanıt: `tests/db/schema.test.ts`
- [x] İki farklı kullanıcıyla çapraz erişim testleri başarısız (erişim reddedilir). → Kanıt: `tests/db/access.test.ts`, gerçek yerel Supabase'de iki kullanıcı
- [x] Storage bucket private durumdadır. → Kanıt: `tests/db/schema.test.ts`; herkese açık adres `tests/db/storage.test.ts` içinde reddedilir
- [x] Supabase secret anahtarı istemci bundle veya public env içinde yoktur. → Kanıt: Deneme anahtarıyla derlendi, `.next/static` taramasında 0 dosya
- [x] Yeni ortam migration dosyalarıyla kurulabilir. → Kanıt: `npm run db:reset` boş veritabanını kurdu, ardından 50/50 test geçti

## 4 Temel İlke Kontrolü (bu faza özel)
Genel kurallar: `docs/DORT_TEMEL_ILKE.md` ve `.claude/rules/`. Çatışmada öncelik: Güvenlik → Performans → UX → Tasarım.

### (i) Güvenlik
- [x] **Bu fazın ana odağı.** Tüm kullanıcı tablolarında RLS açık. `motorcycles` için `select/insert/update/delete` ayrı owner policy; `profiles` için `select/update`; `analyses` ve `analysis_images` için yalnızca `select`. → Kanıt: Policy listesi testi tam eşleşme arar
- [x] Negatif test: kullanıcı publishable anahtar ve kendi oturumuyla **kendi** analizini ekleyemez, değiştiremez, silemez. → Kanıt: `access.test.ts`: 6 deneme de `42501` ile reddedildi (analiz ve fotoğraf kaydı)
- [x] Storage bucket private; storage policy kullanıcıyı `auth.uid()` ile eşleştirsin ve yalnızca okuma versin; doğrudan yükleme ve silme reddedilsin. → Kanıt: `storage.test.ts`: yükleme, değiştirme, taşıma, kopyalama ve silme reddedildi
- [x] İki test kullanıcısıyla çapraz erişim testleri (okuma, güncelleme, silme, dosya alma) reddedilsin. → Kanıt: `access.test.ts`, `storage.test.ts`
- [x] Supabase secret anahtarı yalnızca server-only modülde; istemci bundle'ında yok. → Kanıt: `src/lib/server/supabase-admin.ts`; tarayıcı bileşenine eklenince derleme durdu (geçici kopyada denendi)

### (ii) Performans ve Hız
- [x] `owner_id`, `created_at`, `status` gibi sık filtrelenen sütunlarda indeks oluştur. → Kanıt: `tables.sql`; `schema.test.ts`. Sorgu süresi ölçülmedi, henüz veri yok
- [x] RLS policy ifadelerini basit tut (`auth.uid() = owner_id`); policy içinde ağır alt sorgu kullanma. İlişki tutarlılığını bileşik foreign key korusun. → Kanıt: Policy'lerde alt tablo sorgusu yok; ilişki testi `rules.test.ts`

### (iii) Kullanıcı Deneyimi (UX)
- [x] Bu fazda kullanıcıya görünen ekran yok; yalnızca DB hata kodlarını kullanıcı dostu mesajlara çevirecek eşleme tablosunu hazırla. → Kanıt: `src/lib/db-errors.ts`, `tests/unit/db-errors.test.ts`

### (iv) Front-End Tasarım Kalitesi
- [x] Bu fazda arayüz değişikliği yapma; genel tasarım kuralları geçerli. → Kanıt: Arayüz kodu değişmedi (FAZ-02'den kalan not düzeltmesi ayrı commit'tedir)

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

- Tamamlanma tarihi: 22.12.2026
- PR: https://github.com/atesardavas/MotoLens/pull/5
- Dal: `faz-03`
- Test sonucu: `lint`, `format:check`, `typecheck`, `build` geçti; Vitest 89/89, veritabanı testleri 50/50, Playwright 44/44; `npm audit` 0 bulgu.
- Testlerin duyarlılığı: Yerelde izinler bilerek gevşetildi (yazma izni, kapalı RLS, açık Storage policy'si); 11 test kaldı. Veritabanı sıfırlanınca yeniden 50/50 geçti.
- Buluttaki Supabase (22.12.2026): 4 migration kullanıcının onayıyla boş projeye uygulandı; dosya adları buluttaki sürüm numaralarıyla eşitlendi. Sütun, kısıt, indeks, policy, izin, fonksiyon, tetikleyici ve bucket özetleri yerel şemayla karşılaştırıldı: 11 başlığın 11'i aynı. İki kullanıcılı testler bulutta çalıştırılmadı; bu testler yalnızca yerelde ve CI'da çalışır.
- Claude denetimi: `GEÇİŞE HAZIR` (ayrı oturum, `28e31a1`; kararı kullanıcı bildirdi)
- 4 ilke raporu (Güvenlik / Performans / UX / Tasarım):
  - Güvenlik: karşılandı — RLS, salt okunur analizler, private bucket, iki kullanıcılı negatif testler, sır taraması.
  - Performans: kısmen — indeksler ve basit policy hazır; gerçek veri olmadığı için sorgu süresi ölçülmedi.
  - UX: karşılandı — hata kodları Türkçe mesajlara eşlendi. Ekranlara FAZ-04 ve FAZ-05'te bağlanır.
  - Tasarım: karşılandı — arayüz değişmedi.
- İlke çatışması ve seçilen çözüm: Yok.
- Açık riskler:
  - Supabase İrlanda'da (`eu-west-1`), Vercel fonksiyonları ABD'de (`iad1`). Uzaklık her sorguyu yavaşlatır; bölge kararı A-20'dedir.
  - Supabase denetçisi 2 uyarı veriyor: `rls_auto_enable()`. Bu fonksiyonu Supabase'in "Enable RLS on new tables automatically" ayarı ekledi. Yalnızca olay tetikleyicisidir; PostgreSQL doğrudan çağrılmasına izin vermez.
  - Analizi olan motosikleti silme servisi (K-13) yazılmadı: Storage ve analiz silme FAZ-06 ve FAZ-09'dadır.
  - Kullanıcı analizini silerse maliyet kaydı da silinir; günlük sınır istek sayacıyla tutulmalı (FAZ-07).
  - Metin uzunluğu, yıl ve km sınırları ile maliyetin USD olması varsayımdır (`docs/VERITABANI.md`, K-11).
  - Sunucu fotoğrafı yeniden kodladıktan sonra da 4 MB sınırına uymalıdır (FAZ-06).
