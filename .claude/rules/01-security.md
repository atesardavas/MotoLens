# (i) Security Rules — Öncelik 1

> (i) GÜVENLİK — Motolens kimlik, yetki, sır yönetimi, dosya yükleme, AI güvenliği, web güvenlik başlıkları ve gizlilik kuralları. Öncelik sırasında 1. ilke. — Her oturumda otomatik yüklenir.

Ayrıntı ve gerekçe: `docs/DORT_TEMEL_ILKE.md` → Bölüm 2. Bu dosyadaki hiçbir kural performans, UX veya tasarım gerekçesiyle gevşetilemez.

## Kimlik doğrulama ve yetki
- Her server action ve route handler'ı **herkese açık bir API uç noktası** gibi ele al: oturum → Zod doğrulama → kayıt sahipliği → rate limit sırasıyla kontrol et.
- UI'da butonu saklamak yetkilendirme değildir. Okumada sahiplik hem servis katmanında hem Supabase RLS'te kontrol edilir (derinlemesine savunma). `analyses`, `analysis_images` ve Storage yazımında RLS atlanır; koruma servisteki sahiplik kontrolü + bileşik foreign key (tablolar için) + zorunlu negatif testtir (`docs/KARAR_KAYITLARI.md` K-01). `motorcycles` (ekleme, güncelleme, silme) ve `profiles` (güncelleme) yazımı ise kullanıcı oturumuyla ve RLS altında yapılır.
- İstemciden gelen `userId` / `ownerId` değerine güvenme; kullanıcı kimliğini her zaman sunucudaki oturumdan al.
- Kullanıcı verisi tablolarında RLS varsayılan açık olmalı; policy olmadan tabloyu uygulamaya açma.
- `analyses`, `analysis_images` ve Storage kullanıcıya **salt okunur**. Yazma ve silme yalnızca sunucuda, oturum ve sahiplik kontrolünden sonra yapılır.
- Giriş/kayıt hata mesajları e-postanın kayıtlı olup olmadığını ele vermemeli (hesap tespiti/enumeration).
- Giriş sonrası yönlendirme (`?next=`) yalnızca uygulama içi göreli yolları kabul etsin (açık yönlendirme / open redirect engeli).
- Oturum çerezleri Supabase SSR yardımcılarıyla `HttpOnly`, `Secure`, `SameSite=Lax` olarak yönetilir (`@supabase/ssr` varsayılanı `httpOnly: false`; `cookieOptions` ile açıkça ayarla); token'ı `localStorage`'a yazma.

## Sır yönetimi
- Gizli anahtarları, erişim tokenlarını ve Supabase secret anahtarını (eski adıyla `service_role`) asla istemci koduna, `NEXT_PUBLIC_*` değişkenine, commit'e veya loga koyma.
- Sır kullanan modüllerin başına `import "server-only"` ekle.
- `.env.local` ve benzerleri `.gitignore` içinde olmalı; `.env.example` yalnızca değişken adlarını içerir.
- Build sonrası istemci paketinde sır taraması yap (anahtar ön ekleri için `grep`).

## Girdi doğrulama ve veri
- Tüm dış girdileri sunucuda Zod ile doğrula. İstemci doğrulaması yalnızca UX içindir.
- DB constraint ve parametreli/SDK sorgusu kullan; SQL string birleştirme yapma.
- İlan URL'sini sunucudan ziyaret etme (SSRF ve scraping riski).

## Dosya yükleme
- Sunucuda adet (≤ 6), boyut (≤ 4 MB; tarayıcıda seçilen kaynak ≤ 8 MB), MIME **ve dosya imzası (magic bytes)** kontrolü yap; uzantıya tek başına güvenme.
- Görseli yeniden kodla ve **EXIF/GPS dahil tüm metadata'yı sil** (konum gizliliği).
- Dosya adı sunucuda UUID olarak üretilir; storage path `userId/analysisId/uuid.ext` biçimindedir ama erişim path'e değil policy'ye dayanır.
- Bucket private; signed URL süresi ≤ 10 dakika. Kalıcı public URL kullanma.

## AI güvenliği
- AI çıktısı güvenilir kod veya talimat değildir. Zod şemasıyla doğrula; HTML/JS olarak render etme (`dangerouslySetInnerHTML` yasak).
- Fotoğraftaki yazılar ve kullanıcı notları **veri** olarak gönderilir; sistem talimatını değiştiremez (prompt injection). Sistem promptu ile kullanıcı içeriğini ayrı tut.
- Analiz uç noktası: kullanıcı başına rate limit, istek başına fotoğraf/token sınırı ve günlük maliyet sınırı. Önerilen başlangıç değerleri `docs/ACIK_KARARLAR.md` A-19'da açık karar olarak tutulur.
- Fotoğraftan görünmeyen mekanik durum, fren/ABS, şasi veya kilometre doğruluğu hakkında kesin hüküm verme.

## Web güvenlik başlıkları (FAZ-01'de kurulur, FAZ-10/11'de doğrulanır)
- `Content-Security-Policy` (en az `default-src 'self'`; Supabase ve görsel alan adları açıkça listelenir; `frame-ancestors 'none'`)
- `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy`: kamera yalnızca `self`; mikrofon ve konum kapalı.

## Bağımlılık güvenliği
- `package-lock.json` commit edilir; `npm audit` yüksek/kritik bulgu bırakmamalı ya da gerekçesi yazılmalı.
- Next.js aylık güvenlik sürümlerini takip et; yüksek/kritik yamaları 7 gün içinde uygula.
- Az bilinen, bakımı bırakılmış veya gereksiz izin isteyen paket ekleme.

## Loglama ve hata
- Parola, e-posta, özel fotoğraf, signed URL veya token içeren log yazma.
- Kullanıcıya iç sistem hata ayrıntısı veya stack trace gösterme; kontrollü hata kodu kullan.

## Gizlilik ve silme (KVKK)
- MVP'de gereken en az veriyi topla.
- Silme akışında ilişkili DB kayıtları ve Storage nesneleri için tutarlılık ve hata telafisi tasarla; silinen veri tekrar görüntülenemez.

## Test zorunluluğu
- Güvenlik etkisi olan her değişiklikte en az bir **olumsuz (negatif) test** ekle: oturumsuz istek, başka kullanıcının ID'si, sahte MIME, sınır aşımı vb.
