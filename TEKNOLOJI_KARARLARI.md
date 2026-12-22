# Teknoloji Kararları (ADR Özeti)

Kararların nedenleri: `docs/KARAR_KAYITLARI.md`. Açık kararlar: `docs/ACIK_KARARLAR.md`.

## Seçilen yığın

| Katman | Seçim | Gerekçe |
|---|---|---|
| Web çatısı | Next.js App Router | React tabanlı, sunucu ve istemci bileşenlerini aynı uygulamada düzenler |
| Dil | TypeScript strict | Tip hatalarını geliştirme sırasında yakalamaya yardımcı olur |
| Arayüz | Tailwind CSS | Responsive tasarımın tutarlı ve hızlı uygulanması |
| Bileşen | shadcn/ui | Erişilebilir ve özelleştirilebilir temel bileşenler |
| Form doğrulama | Zod + kendi `ActionForm`/`Field` bileşenlerimiz | Kısa formlarda ek paket gerekmez (K-16); React Hook Form FAZ-05'te yeniden değerlendirilir |
| Backend/veri | Supabase PostgreSQL | İlişkisel veri, Auth ve Storage tek platformda |
| Yetkilendirme | Supabase RLS + sunucu kontrolü | Kullanıcıların yalnızca kendi verilerine erişmesi |
| Görsel AI | Sağlayıcı adaptörü üzerinden görsel anlayan API | AI sağlayıcısını daha sonra değiştirebilme |
| Test | Vitest + Playwright | Birim ve kullanıcı akışı testleri |
| Dağıtım | Vercel | Next.js için doğrudan dağıtım desteği |

## Sürüm kararları

> **Kontrol tarihi:** 15.12.2026. Sürümler resmi sürüm notları ve sürüm takip sitelerinden kontrol edilmiştir. Kural: **ana sürüm (major) aşağıdaki tabloda sabitlenir**, tam sürüm FAZ-01'de kurulumla `package-lock.json` içine yazılır ve lock dosyası commit edilir. Ana sürüm yükseltmesi yalnızca ayrı bir karar kaydıyla yapılır.

| Teknoloji | Seçilen sürüm hattı | Not |
|---|---|---|
| Node.js | **26.x LTS** | Ekim 2026'dan beri LTS. FAZ-01'de Vercel'in Node 26'yı desteklediği doğrulanır; desteklemiyorsa 24.x LTS (bakım dönemi, Nisan 2028'e kadar) kullanılır. `package.json` → `"engines": { "node": ">=26 <27" }` ve `.nvmrc` |
| Next.js | **16.5.x** (App Router, Turbopack) | 16.x Active LTS hattıdır. 15.12.2026 tarihli güvenlik yamasını içeren en son 16.5 yaması kurulmalıdır |
| React / React DOM | **19.x** | Next.js 16'nın istediği sürüm; ayrıca sürüm seçilmez |
| TypeScript | **6.0.x** (`strict: true`) | TypeScript 7 (Temmuz 2026) Next.js araç zinciriyle uyumu doğrulanana kadar ertelenmiştir → Açık karar |
| Tailwind CSS | **4.3.x** | v4 CSS-first yapılandırma (`@theme`); `tailwind.config.js` zorunlu değil |
| shadcn/ui | CLI ile kurulum (paket değil) | Bileşen kodu repoya kopyalanır; kurulum tarihi `docs/UI_UX_NOTES.md`'ye yazılır |
| İkon seti | lucide-react (shadcn varsayılanı) | Tek ikon seti; ikinci set eklenmez |
| React Hook Form | **7.x** | Kurulmadı (K-16) |
| Zod | **4.x** | Giriş verisi ve AI çıktısı şemaları |
| Supabase | `@supabase/supabase-js` **2.x** + `@supabase/ssr` | Supabase CLI ile yerel geliştirme ve migration. Yeni publishable/secret anahtarlar kullanılır; eski `anon`/`service_role` anahtarları kullanılmaz |
| Vitest | **4.x** | Birim/entegrasyon testleri |
| Playwright | **1.65.x** | E2E + ekran görüntüsü (görsel regresyon) testleri |
| ESLint | **9.x** (flat config) | `eslint-plugin-jsx-a11y` 6.10.2 ESLint 10'u desteklemiyor. ESLint 9'un resmi desteği 06.08.2026'da bitti → `docs/ACIK_KARARLAR.md` A-21 |
| Lighthouse / Lighthouse CI | Güncel kararlı sürüm | FAZ-10 ölçümlerinde kullanılan sürüm rapora yazılır |

**FAZ-01'de kurulan sürümler (21.12.2026):** Node.js 26.15.1, Next.js 16.5.3, React 19.3.1, TypeScript 6.0.3, Tailwind CSS 4.3.5, Vitest 4.1.12, Playwright 1.65.2, ESLint 9.39.5. Vercel'in Node.js 26'yı varsayılan sürüm olarak desteklediği resmi belgesinin arama sonucundan doğrulandı. React Hook Form ve Zod ilk kullanılacakları fazda kurulur.

**FAZ-03'te kurulanlar (22.12.2026):** `@supabase/supabase-js` 2.121.0, `@supabase/ssr` 0.12.7, Supabase CLI (`supabase`) 3.7.0; yerel PostgreSQL 17.

**FAZ-04'te kurulan (22.12.2026):** Zod 4.6.7.

**Next.js belgesi:** Kurulu sürümün resmi belgesi `node_modules/next/dist/docs/` klasöründedir. 16.5'te bazı kullanımlar değişti (örneğin `error.tsx` artık `reset` yerine `retry` alır); kod yazmadan önce buraya bakılır.

**Sürüm güvenliği:** Next.js ayda bir planlı güvenlik sürümü yayınlıyor. Her ay bu sürümler takip edilir; yüksek ya da kritik seviyeli yamalar 7 gün içinde uygulanır (ayrıntı: `.claude/rules/01-security.md`).

## Neden mobil öncelikli web/PWA?

Kullanıcı fotoğrafı telefonundan yükleyebilmeli; ancak başlangıçta Android ve iOS için iki ayrı uygulama geliştirmek ek maliyet ve öğrenme yükü getirir. Responsive web uygulaması tek kod tabanıyla telefon ve bilgisayarda çalışır. PWA yüklenebilirlik ve temel uygulama benzeri deneyim sağlayabilir; kamera/galeri davranışı cihaz ve tarayıcıya göre test edilmelidir.

## Mimari yaklaşım

- Next.js App Router; sunucu bileşenleri varsayılan, etkileşim gerektiğinde istemci bileşeni.
- UI → server action/route handler → doğrulama → servis katmanı → Supabase/AI sağlayıcısı.
- AI SDK çağrısı yalnızca sunucuda yapılır.
- Okuma, kullanıcı oturumuna bağlı Supabase istemcisiyle ve RLS altında yürür. `analyses`, `analysis_images` ve Storage yazımları yalnızca sunucuda, oturum ve sahiplik kontrolünden sonra secret anahtarla yapılır (K-01). Secret anahtar asla istemci tarafında kullanılmaz.
- AI entegrasyonu `AIAnalysisProvider` benzeri arayüz arkasında tutulur; sağlayıcıya özel kod tek modülde kalır.
- Zod şemaları hem giriş verisini hem AI çıktısını doğrular.

## Performans kararları

- Fotoğraf boyutu ve adedi sınırlandırılır; yüklemeden önce istemci tarafında uzun kenar ≤ 2048 px'e küçültme **zorunludur**, sunucu doğrulaması da zorunludur. Fotoğraflar tek tek route handler'a gönderilir; sunucu sınırı dosya başına 4 MB'tır (K-02).
- Büyük görseller lazy-load edilir ve uygun boyutlarda sunulur.
- AI analizi uzun sürebileceğinden durum (`draft`, `pending`, `processing`, `completed`, `failed`) ile yönetilir. MVP'de iş Next.js `after()` ile çalışır; süresi geçen kayıt `failed` sayılır ve "Tekrar dene" sunulur (K-03). İhtiyaç ölçülürse kuyruk sistemine geçilir.
- Gereksiz realtime, global state ve ek paket kullanılmaz.
- Cache yalnızca kullanıcıya özel olmayan ve güvenli şekilde cache edilebilen veriler için kullanılır.

## Güvenlik kararları

- En az yetki ilkesi; tüm tablo ve storage bucket erişimleri için RLS/policy.
- Gizli anahtarlar `NEXT_PUBLIC_` değişkeni olamaz.
- Kullanıcı sahipliği her mutation ve okuma işleminde sunucu tarafında doğrulanır.
- Fotoğraf bucket'ı private; gerektiğinde kısa ömürlü signed URL.
- Dosya uzantısı tek başına güvenilir değildir; MIME ve içerik/başlık kontrolü, boyut ve adet sınırı uygulanır.
- Route seviyesinde rate limit ve abuse koruması eklenir.
- AI çıktısı doğrulanır, HTML olarak render edilmez; modelin talimatları veya görsel içindeki metinler sistem kurallarını değiştiremez.

## Henüz sabitlenmeyen kararlar

Tam ve güncel liste `docs/ACIK_KARARLAR.md` dosyasındadır. Teknolojiyle ilgili olanlar:

- AI sağlayıcısı/modeli ve bir analiz başına tahmini maliyet
- Fotoğraf başına çözünürlük/token sınırları
- E-posta sağlayıcısı (FAZ-11)
- Üretim ortamındaki bölge/hosting tercihi
- TypeScript 7'ye geçiş zamanı

Bu kararlar ilgili fazda güncel dokümantasyon, maliyet ve küçük bir prototip ile doğrulanır. Model adı veya fiyatı bu plan içinde sabitlenmemiştir.
