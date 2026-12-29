# Veritabanı ve Erişim Kuralları

Şemanın kaynağı `supabase/migrations/` klasörüdür. Migration, veritabanını adım adım kuran sıralı SQL dosyasıdır. Supabase panelinden elle tablo veya izin değiştirilmez; her değişiklik yeni bir migration dosyasıdır. Birleşmiş (merge) migration sonradan düzenlenmez.

## 1. Migration dosyaları

| Dosya | İçerik |
|---|---|
| `20261222003548_tables.sql` | 4 tablo, kısıtlar, indeksler, `updated_at` ve otomatik profil |
| `20261222003609_row_level_security.sql` | RLS policy'leri ve tablo izinleri |
| `20261222003736_storage.sql` | Private `analysis-images` bucket'ı ve okuma policy'si |
| `20261222003748_rate_limits.sql` | İstek sınırı sayacı (K-09) |
| `20261223084505_draft_only_photos.sql` | Fotoğraf kaydı yalnızca taslakta değişir (K-31) |
| `20261223084533_one_draft_per_motorcycle.sql` | Bir motosikletin en fazla bir taslağı olur (K-27). Aynı motosikletin birden fazla taslağı varsa uygulanamaz ve hata verir; önce kontrol edilir |
| `20261227223100_start_analysis.sql` | `start_analysis()`, `analysis_images.deleting_at`, `analyses.ai_duration_ms` (K-32). |
| `20261228232925_start_analysis_rejects_deleting.sql` | `start_analysis()`, silinmeye başlayan analizi reddeder (K-52) |

Dosya adındaki sayı, buluttaki migration geçmişindeki sürüm numarasıyla aynı olmalıdır; değilse aynı dosya ikinci kez uygulanmaya çalışılır.

## 2. Kim ne yapabilir?

RLS (Row Level Security), her satır için "bu kişi bunu görebilir mi?" kuralıdır. Koşul her yerde "oturumdaki kullanıcı = kaydın sahibi"dir. Oturumsuz istek hiçbir tabloya erişemez.

| Veri | Kullanıcı (kendi kaydı) | Sunucu (secret anahtar) |
|---|---|---|
| `profiles` | Okur; yalnızca `display_name` değiştirir | Okur |
| `motorcycles` | Okur, ekler, değiştirir, siler; sahibi değiştiremez | Okur |
| `analyses`, `analysis_images` | **Yalnızca okur** (K-01) | Okur, ekler, değiştirir, siler |
| Storage `analysis-images` | **Yalnızca okur**; klasör adı kendi kimliği olmalı | Okur, ekler, değiştirir, siler |
| `private.rate_limits` | Erişemez | Yalnızca `consume_rate_limit()` ile |

- Yeni tablo ve fonksiyon API'ye kapalı başlar; izin migration'da açıkça yazılır.
- Kullanıcı kendi dosyası için bağlantı süresini kendisi seçebilir. Uygulamanın ürettiği bağlantı en fazla 10 dakikadır (FAZ-06).

## 3. Veritabanının kendi koruduğu kurallar

| Kural | Nasıl? |
|---|---|
| Analiz başkasının motosikletine, fotoğraf başkasının analizine bağlanamaz | Bileşik foreign key (K-06) |
| Analizde en fazla 6 fotoğraf, eşzamanlı istekte de | `sort_order` 0–5 ve analiz içinde benzersiz |
| Fotoğraf kaydı yalnızca `draft` analizde eklenir, değişir, silinir; analizin kendisi silinirken engel olmaz | `require_draft_analysis` tetikleyicisi, hata kodu `55000` (K-31) |
| Bir motosikletin en fazla bir `draft` analizi olur; başlatılmış analizler sayılmaz | Koşullu benzersiz indeks, hata kodu `23505` (K-27) |
| Analiz yalnızca `draft`/`failed` iken, fotoğrafı varken, silinen fotoğrafı yokken, kendisi silinmeye başlamamışken ve günlük sınır içinde başlar; kullanıcının aynı anda bir analizi çalışır | `start_analysis()`; tek işlem, yalnızca sunucu çağırabilir (K-32) |
| Dosya yolu `sahip/analiz/…` biçimindedir | Check kısıtı (`storage_path`, `preview_path`) |
| Rapor yalnızca `completed`, hata kodu yalnızca `failed` kaydındadır | Check kısıtı |
| Analizi olan motosiklet silinemez | `on delete restrict` (K-13) |
| Hesap silinince kayıtlar silinir | `on delete cascade` (K-04). Storage dosyalarını silmez; önce sunucu siler (`src/lib/server/deletion-service.ts`) |

**Varsayım olan sınırlar** (FAZ-05'te gözden geçirildi, değişmedi; form daha dar sınır uygular: K-24): marka ve model 60, not 2000, görünen ad 80 karakter; yıl 1900–2100; km en fazla 2.000.000.

## 4. Hata kodları

Kod → kullanıcı mesajı eşlemesi: `src/lib/db-errors.ts`. Veritabanının kendi mesajı ekrana yazılmaz. Yetkisiz erişim "Kayıt bulunamadı" ile aynı mesajı verir.

## 5. İstemciler

| Modül | Anahtar | RLS |
|---|---|---|
| `src/lib/supabase/server.ts` → `createUserClient()` | Publishable + kullanıcı oturumu | Geçerli |
| `src/lib/server/supabase-admin.ts` → `createAdminClient()` | Secret | **Atlanır**; yalnızca oturum ve sahiplik kontrolünden sonra. Yönetici panelinde (`admin-service.ts`) sahiplik yerine yönetici yetkisi denetlenir |

İkisi de `server-only`'dir; tarayıcı bileşenine eklenirse derleme durur.

### Yönetici yetkisi (K-66)

Yetki, Supabase'in `auth.users` tablosundaki `raw_app_meta_data` alanındadır. Panelde yetki verme ekranı yoktur; SQL ile verilir. Bulutta yalnızca kullanıcının onayıyla çalıştırılır. Gerçek adres bu belgeye yazılmaz.

```sql
-- Ver (sonuçta tam 1 satır görünmeli)
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role": "admin"}'::jsonb
where email = 'ADRES'
returning id;

-- Geri al (sonraki istekte geçerlidir)
update auth.users
set raw_app_meta_data = raw_app_meta_data - 'role'
where email = 'ADRES'
returning id;
```

Aynı ifadeler `admin.test.ts` içinde yerelde denenir.

## 6. Yerelde çalıştırma

Docker Desktop açık olmalıdır.

| Komut | Ne yapar? |
|---|---|
| `npm run db:start` / `npm run db:stop` | Yerel Supabase'i açar / kapatır |
| `npm run db:reset` | **Yerel** veriyi siler, migration'ları baştan uygular |
| `npm run test:db` | Erişim, Storage ve kısıt testleri |
| `npm run db:types` | `database.types.ts` dosyasını şemadan üretir; her migration'dan sonra çalıştırılır |

Docker yoksa aynı testler GitHub Actions'taki `veritabani` işinde çalışır.
