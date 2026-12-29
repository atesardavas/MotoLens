# Değişiklik Kaydı

## 1.16 — 29.12.2026 · FAZ-15: tanıtım içeriği ve zengin tasarım
- **Yeni sayfalar:** `/ornek-rapor`, `/rehber`, `/hakkinda`. Ana sayfa yeni sahne, çizim ve bölümlerle zenginleşti.
- **Yeni:** tema düğmesi (`tema` çerezi), üç çizgi menü, boş panelde ve boş motosiklet listesinde ilk adımlar.
- **Yeni:** `KULLANIM_KILAVUZU.md`.
- Yeni paket ve migration yok. Kararlar: K-67, K-68.

## 1.15 — 29.12.2026 · FAZ-14: yönetici paneli
- **Yeni:** `/yonetim` (sayılar) ve `/yonetim/kullanicilar` (hesap listesi, hesap kapatma ve açma). Yetkisi olmayan herkes 404 görür.
- Kapatılmış hesapla giriş, yanlış şifreyle aynı yanıtı ve bekleme süresini alır.
- `/gizlilik` ve `/profil` metinleri yöneticinin neyi gördüğüne göre düzeltildi.
- Yeni paket ve migration yok. Karar: K-66. Yetki verme SQL'i: `docs/VERITABANI.md`, Bölüm 5.

## 1.14 — 28.12.2026 · FAZ-11: yayınlama ve ana ekrana ekleme
- **Yeni:** manifest ve ikonlar, `/gizlilik` sayfası, `docs/YAYINLAMA.md` (ayarlar, kontrol listesi, geri alma), `npm run test:canli` (yayındaki siteyi dener).
- Ana sayfadaki "gerçek analiz yapılamıyor" uyarısı artık yalnızca AI anahtarı yokken görünür.
- FAZ-10 denetiminin iki P2 bulgusu giderildi: yavaş veritabanı testi `/profil` sayfasını, JS bütçesi testi kalan sayfaları da denetliyor.
- Denetim düzeltmesi: canlı deneme testi hata olunca şifre ve e-postayı dosyaya yazmıyor; gizlilik metni ve geri alma adımları netleşti.
- Kullanıcı onayıyla: Vercel bölgesi İrlanda yapıldı (K-59), FAZ-10 migration'ı buluta uygulandı.
- Yeni paket ve migration yok. Kararlar: K-55 – K-61.

### FAZ-11 kapanışı (29.12.2026)
- Ayrı oturumdaki denetim `961ad97` commit'i için `GEÇİŞE HAZIR` kararı verdi. PR 13, 14 ve 15: https://github.com/atesardavas/MotoLens/pull/15

## 1.13 — 28.12.2026 · FAZ-10: test, performans ve güvenlik denetimi
- **Yeni:** `docs/TEST_RAPORU.md`, kayıttan hesap silmeye yalnızca klavyeyle tam akış testi.
- Kişisel sayfalarda başlık ve sabit bilgi artık veritabanını beklemiyor; 3 sn'yi aşan ana içerik (LCP) ölçümlerinin nedeni bulundu ve giderildi (K-53).
- Silinmeye başlayan analizi veritabanı da yeniden başlatmıyor (K-52). Yeni migration; FAZ-11'de buluta uygulandı.
- Kararsız istek sınırı testinin nedenleri giderildi (K-54). Yeni paket yok.

### FAZ-10 kapanışı (28.12.2026)
- Ayrı oturumdaki denetim `822dedc` commit'i için `GEÇİŞE HAZIR` kararı verdi. FAZ-10, PR 12 ile `main`'e birleştirilir (https://github.com/atesardavas/MotoLens/pull/12).

## 1.12 — 28.12.2026 · FAZ-09: analiz geçmişi, analiz ve hesap silme
- Panel ve geçmiş gerçek kayıtları gösteriyor; örnek analizler ve prototip şeridi kaldırıldı.
- Analiz (taslak, çalışan, tamamlanmış), analizleriyle birlikte motosiklet ve hesap kalıcı olarak silinebiliyor. Önce fotoğraflar, sonra kayıtlar; yarım kalan silme yeniden denenebiliyor.
- Hesap silme şifreyi yeniden soruyor ve oturumu kapatıyor.
- **Yeni:** `src/lib/server/deletion-service.ts`. Yeni paket ve migration yok. Kararlar: K-47 – K-51.

### FAZ-09 kapanışı (28.12.2026)
- Ayrı oturumdaki denetim `1f8f2fc` commit'i için `GEÇİŞE HAZIR` kararı verdi. FAZ-09, PR 11 ile `main`'e birleştirilir (https://github.com/atesardavas/MotoLens/pull/11).

## 1.11 — 27.12.2026 · FAZ-08: analiz raporu ve risk gösterimi
- Tamamlanan analizin raporu `/analizler/[id]` ekranında gerçek sonuçla açılıyor: genel sonuç, kanıt kalitesi, bulgular, fotoğraflar, değerlendirilemeyenler, kontrol listesi ve etiket sözlüğü.
- Kayıtlı sonuç okunurken yeniden doğrulanıyor; bozuk kayıt gösterilmiyor.
- **Yeni:** tam boy fotoğraf için `GET /api/analyses/[id]/images/[imageId]`; yalnızca tıklanınca açılır.
- A-07 kapandı (K-40 – K-43). Yeni paket ve migration yok.
- Denetim düzeltmeleri (`BLOKE`, `377cadc`): bulgudan gidilen fotoğraf geniş ekranda tam görünüyor (K-45); yetersiz kanıtta kanıt kalitesi metni çelişmiyor (K-44).

### FAZ-08 kapanışı (28.12.2026)
- Ayrı oturumdaki ikinci denetim `3d6c4db` commit'i için `GEÇİŞE HAZIR` kararı verdi. FAZ-08, PR 10 ile `main`'e birleştirilir (https://github.com/atesardavas/MotoLens/pull/10).

## 1.10 — 23.12.2026 · FAZ-07: yapay zekâ analiz servisi
- "Analizi başlat", bekleme ekranı, durum sorgusu ve "Tekrar dene" çalışıyor. Sağlayıcı Google Gemini ücretsiz katmanıdır (K-39); yerelde gerçek istekle denendi (`docs/AI_DENEME_SONUCU.md`). Otomatik testler sahte sağlayıcı kullanır. **Yeni:** `docs/AI_SAGLAYICI_KARSILASTIRMA.md`, `/api/analyses/[id]/status`.
- AI çıktısı şeması, prompt, zaman aşımı, sınırlı yeniden deneme, günlük sınır ve ücret kaydı eklendi.
- Yeni migration: başlatma tek işlemde; silinmekte olan fotoğraf varken analiz başlamaz.
- Yükleme ekranındaki gizlilik bilgisine motosiklet bilgileri ve not eklendi.
- A-14, A-15 ve A-19 kapandı (K-32 – K-37). Yeni paket yok.
- Kapsam ödev teslimine göre daraltıldı (K-38, A-27). **Yeni:** `docs/ODEV_PLANI.md`.

### FAZ-07 kapanışı (27.12.2026)
- Ayrı oturumdaki denetim `940e980` commit'i için `GEÇİŞE HAZIR` kararı verdi; K-05 maddesi kabul edilen risk olarak açık kaldı. FAZ-07, PR 9 ile `main`'e birleştirilir (https://github.com/atesardavas/MotoLens/pull/9).
- `start_analysis` migration'ı buluttaki Supabase'e uygulandı; dosya adı buluttaki sürümle eşitlendi.

## 1.9 — 22.12.2026 · FAZ-06: fotoğraf yükleme ve depolama
- Yeni analizde motosiklet seçilince taslak oluşuyor; `/analizler/[id]` ekranında en fazla 6 fotoğraf ekleniyor ve siliniyor. **Yeni:** `/api/analyses/[id]/images` ve `/api/analyses/[id]/images/[imageId]`.
- Fotoğraf tarayıcıda 2048 piksele küçültülüyor; sunucu imzayı denetleyip yeniden kodluyor, EXIF/GPS siliniyor.
- Yeni migration: fotoğraf kaydı yalnızca taslakta değişir.
- `sharp` doğrudan bağımlılık oldu. CSP yalnızca fotoğraf bucket'ının imzalı bağlantılarına açıldı.
- A-13, A-26 ve A-19'un fotoğraf satırı kapandı (K-27 – K-31). `PrototypeForm` silindi.
- Testte bulunup düzeltildi: yavaş ağda sayfa hazır olmadan seçilen fotoğraf kayboluyordu.
- Denetim düzeltmeleri (`BLOKE`, `65f0443`): geri ve ileri tuşundan sonra fotoğraf listesi sunucuyla aynı; bozuk dosya yer kaplarken doğru mesaj; kaybolan düğmedeki focus başlığa geçiyor; aynı yükleme kimliği aynı anda gelince aynı fotoğraf dönüyor; bir motosiklete aynı anda tek taslak açılıyor (yeni migration). FAZ-07 ve FAZ-10'a birer görev eklendi.

### FAZ-06 kapanışı (23.12.2026)
- Ayrı oturumdaki ikinci denetim `dbf0213` commit'i için `GEÇİŞE HAZIR` kararı verdi. FAZ-06, PR 8 ile `main`'e birleştirilir (https://github.com/atesardavas/MotoLens/pull/8).
- İki migration buluttaki Supabase'e uygulandı; dosya adları buluttaki sürümlerle eşitlendi.
- Gerçek telefonda kamera ve galeri denemesi kullanıcı onayıyla FAZ-11'e taşındı.

## 1.8 — 22.12.2026 · FAZ-05: motosiklet kayıt yönetimi
- Motosiklet ve scooter kaydı ekleme, listeleme, görüntüleme, düzenleme ve silme gerçek veriyle çalışıyor (`/motosikletler`). Menüye "Motosikletler" eklendi.
- Yeni analiz ekranı gerçek kayıtları gösteriyor; sonraki adım hâlâ örnektir ve ekranda yazar.
- Ortak form alanları (`SelectField`, `TextareaField`, `ChoiceField`, `FormSection`) eklendi; `ConfirmDialog` sunucu işlemini, beklemeyi ve hatayı gösterebiliyor.
- A-30 kapandı; K-23 – K-26 yazıldı. Yeni paket ve migration yok.
- Denetim düzeltmesi: kişisel sayfalarda alt bilgi ilk ekranın altında başlar; veritabanı yavaşken yükleniyor iskeleti sayfayı kaydırmaz. Yeni test: `tests/e2e/yavas-veritabani.spec.ts`.
- FAZ-04 ikinci denetiminin P2 bulgusu: giriş ekranının 5 görüntüsü yenilendi (`d36f070`).

### FAZ-05 kapanışı (22.12.2026)
- Ayrı oturumdaki ikinci denetim `6038ec5` commit'i için `GEÇİŞE HAZIR` kararı verdi. FAZ-05, PR 7 ile `main`'e birleştirilir (https://github.com/atesardavas/MotoLens/pull/7).

## 1.7 — 22.12.2026 · FAZ-04: kimlik doğrulama ve profil
- Kayıt, e-posta doğrulama, giriş, çıkış, şifre sıfırlama ve profil güncelleme gerçek hesapla çalışıyor. **Yeni:** `docs/KIMLIK_DOGRULAMA.md`, `/sifremi-unuttum`, `/sifre-yenile`, `/dogrulama-gonder`, `/auth/confirm`.
- Kişisel sayfalar hem proxy'de hem sayfada oturum istiyor. CSP'den script için `'unsafe-inline'` kalktı.
- Zod kuruldu. Tarayıcı testleri artık yerel Supabase ister; GitHub'da `veritabani` işinde çalışır.
- A-06, A-17, A-25, A-28 – A-31 ve A-19'un giriş satırı kapandı (K-14 – K-22). `CLAUDE.md`'ye "geri alınabilir konularda sorma" tercihi eklendi.
- Denetim düzeltmeleri (`BLOKE`, `570931c`): doğrulanmamış hesap yanlış şifreyle aynı yanıtı alıyor; başarısız giriş süresi eşitlendi; tek ağdan denemeler hesabı kilitlemiyor; Supabase ayarı yokken 500 yerine yönlendirme; süresi dolmuş bağlantı testi; profil yüklenirken oluşan ikinci `h1` kaldırıldı.
- Not: Test dosyaları yanlışlıkla "ekran görüntüleri güncellendi" commit'ine (`d6fd056`) girdi. Geçmiş yeniden yazılmadı.

### FAZ-04 kapanışı (22.12.2026)
- Ayrı oturumdaki ikinci denetim `975070c` commit'i için `GEÇİŞE HAZIR` kararı verdi. FAZ-04, PR 6 ile `main`'e birleştirilir (https://github.com/atesardavas/MotoLens/pull/6).

## 1.6 — 22.12.2026 · FAZ-03: veritabanı ve güvenlik temeli
- 4 migration eklendi: tablolar, RLS ve izinler, private `analysis-images` bucket'ı, istek sınırı sayacı. **Yeni:** `docs/VERITABANI.md`.
- Kullanıcı ve yönetici Supabase istemcileri ayrı `server-only` modüllerde; oturum çerezi HttpOnly.
- 50 veritabanı testi (`npm run test:db`) ve GitHub Actions'ta `veritabani` işi eklendi.
- Veritabanı hata kodları Türkçe mesajlara eşlendi (`src/lib/db-errors.ts`).
- A-08 – A-12 kapandı (K-09 – K-13).
- Migration'lar buluttaki Supabase projesine uygulandı; dosya adları buluttaki sürümlerle eşitlendi.

### FAZ-03 kapanışı (22.12.2026)
- Ayrı oturumdaki denetim `28e31a1` commit'i için `GEÇİŞE HAZIR` kararı verdi. FAZ-03, PR 5 ile `main`'e birleştirilir (https://github.com/atesardavas/MotoLens/pull/5).

## 1.5 — 21.12.2026 · FAZ-02: UI/UX ve tasarım sistemi
- Tasarım tokenları, Barlow yazı ailesi, logo ve motosiklet çizimi eklendi; `docs/UI_UX_NOTES.md` yeniden yazıldı.
- Temel bileşenler, menüler ve ekran iskeletleri (ana sayfa, giriş, kayıt, panel, analizler, yeni analiz, durum, rapor, profil) eklendi. Veri `src/mocks/` içindedir ve ekranda mock olarak yazar.
- `global-error.tsx`, kontrast testi, ekran durumu testleri ve `npm run test:visual` eklendi.
- `@base-ui/react` kaldırıldı; JS 151–156 KB, font 77,8 KB ölçüldü.
- Kullanıcı kararıyla (K-08, A-23) karanlık tema eklendi; cihazın ayarını izler, ek JavaScript getirmez.
- A-30 (form paketi) ve A-31 (şifre uzunluğu) açıldı.

### FAZ-02 kapanışı (22.12.2026)
- Ayrı oturumdaki denetim `719b345` commit'i için `GEÇİŞE HAZIR` kararı verdi. FAZ-02, PR 4 ile `main`'e birleşti (https://github.com/atesardavas/MotoLens/pull/4, merge commit `d3d63d3`).
- Kullanıcı AutoLens'e baktı: "benzemiyor". AutoLens'i daha modern, Motolens'i daha basit buldu; bu, FAZ-08 için tasarım notudur.

## 1.4 — 21.12.2026 · FAZ-01: proje kurulumu ve temel altyapı
- Next.js, TypeScript strict, Tailwind ve shadcn/ui kuruldu; sürümler `TEKNOLOJI_KARARLARI.md`'ye yazıldı.
- Güvenlik başlıkları, hata ve bulunamadı sayfaları, Vitest/Playwright testleri ve GitHub Actions eklendi.
- README'ye kurulum adımları (6.1) ve paket gerekçeleri (6.2) eklendi. **Yeni:** `docs/UI_UX_NOTES.md`.
- İlk performans ölçümü kaydedildi. A-28 (CSP `'unsafe-inline'`) ve A-29 (JS bütçesi) açıldı.
- Vercel deneme yayını yapıldı: https://motolens-gilt.vercel.app

### FAZ-01 kapanışı (21.12.2026)
- Ayrı oturumdaki denetim `6e03966` commit'i için `GEÇİŞE HAZIR` kararı verdi. FAZ-01, PR 3 ile `main`'e birleşti (https://github.com/atesardavas/MotoLens/pull/3, merge commit `fc7727d`).

## 1.3 — 21.12.2026 · FAZ-00: proje analizi ve mimari
- **Yeni:** `FAZ-DURUMU.md`, `docs/MIMARI_OZET.md`, `docs/TEHDIT_MODELI.md`, `docs/EKRANLAR_VE_AKISLAR.md`, `docs/KARAR_KAYITLARI.md`, `docs/ACIK_KARARLAR.md`, `docs/OKUL_SARTLARI.md`.
- Kullanıcının onayladığı kararlar (K-01 – K-06) veri modeline, teknoloji kararlarına, kurallara ve faz dosyalarına işlendi.
- Şifre sıfırlama FAZ-04'e, hesap silme FAZ-09'a eklendi.
- Çelişkiler giderildi: `owner_id`, zorunlu küçültme, 4 MB sunucu sınırı, `draft` durumu, JS bütçesi ölçümü, `unoptimized` özel görseller, HttpOnly çerez ayarı, bileşik foreign key, ESLint 9, yeni Supabase anahtarları, `preload`.
- Yükleme ekranındaki gizlilik metni düzeltildi: fotoğrafın AI servisine gönderildiği artık söyleniyor.

### FAZ-00 denetim düzeltmesi (21.12.2026)
- `main` birleştirildi; `PROJE_MAKALESI.md` (PR 1) yükleme sınırları, MVP listesi, gizlilik ve silme davranışı bakımından kararlara uyduruldu.
- RLS anlatımı düzeltildi: `analyses`, `analysis_images` ve Storage yazımında RLS'in atlandığı ve yerine gelen korumalar yazıldı (K-01).
- Onaylar kayda geçti: K-06, K-01'in Storage kapsamı, T-1 – T-5, hesap silerken şifre. Deneme yayını, test araçları ve CI, K-07 ile FAZ-01'e eklendi.
- A-01 (5 Ocak 2027), A-04 ve A-05 kapandı. A-25 (e-posta doğrulama yöntemi), A-26 (küçültme sonrası 4 MB aşımı) ve A-27 (FAZ-12 teslime girecek mi) açıldı.
- FAZ-09'a takılan kayıtların `failed` gösterilmesi eklendi; idempotency kuralı A-09 ile uyumlu yazıldı; FAZ-11 e-posta ayarı A-17'ye bağlandı.
- README'ye şifre sıfırlama, hesap silme ve `PROJE_MAKALESI.md` eklendi.

### FAZ-00 kapanışı (21.12.2026)
- İkinci denetim `b342285` commit'i için `GEÇİŞE HAZIR` kararı verdi. FAZ-00, PR 2 ile `main`'e birleşti (https://github.com/atesardavas/MotoLens/pull/2, merge commit `a46ab24`).
- `motorcycles` ve `profiles` yazımının kullanıcı oturumuyla ve RLS altında yapıldığı güvenlik kuralına, 4 ilke belgesine ve README'ye eklendi.
- Rate limit ve maliyet başlangıç değerlerinin adresi A-19 olarak düzeltildi. Silme davranışının K-04 ile belirlendiği, yalnızca saklama süresinin (A-24) açık kaldığı yazıldı.

## 1.2 — 15.12.2026 · Cursor'dan Claude Code'a geçiş
- GitHub için `.gitignore` ve `.claude/rules/08-git-workflow.md` (faz dalları, commit mesaj biçimi, sır güvenliği) eklendi.
- Projede artık Cursor kullanılmıyor; planlama, kodlama, test ve denetim **Claude Code** ile yapılıyor.
- `.cursor/rules/*.mdc` dosyaları `.claude/rules/*.md` dosyalarına taşındı. Her oturumda geçerli olan kurallar başlık bölümü (frontmatter) olmadan yazıldı; belirli dosyalara özel kurallarda Cursor'un `globs` alanı yerine Claude'un `paths` alanı kullanıldı.
- `CLAUDE.md` geliştirici + denetçi rolüne göre yeniden yazıldı. Oturumlar iki türe ayrıldı: **uygulama** ve **denetim**.
- README'deki çalışma düzeni, faz döngüsü ve "Şu an ne yapmalısın?" adımları Claude Code'a göre güncellendi.
- Faz dosyalarındaki "Cursor'a verilecek prompt" başlıkları "Claude Code'a verilecek prompt" oldu.
- `prompts/` dosyalarındaki Cursor atıfları kaldırıldı. Denetimin ayrı ve temiz bir oturumda yapılması kural olarak yazıldı.
- Kaynaklar: Cursor Rules bağlantısının yerine Claude Code CLAUDE.md / `.claude/rules/` belgeleri eklendi.

## 1.1 — 15.12.2026 · Final Proje Dosyası C aşaması b ve d maddeleri

### C-b) Teknolojiler ve sürümleri
- `TEKNOLOJI_KARARLARI.md` dosyasına **“Sürüm kararları”** tablosu eklendi: Node.js 26 LTS, Next.js 16.5, React 19, TypeScript 6.0, Tailwind CSS 4.3, Zod 4, Vitest 4, Playwright 1.65 ve diğerleri.

### C-d) 4 temel ilke
- **Yeni:** `docs/DORT_TEMEL_ILKE.md` — öncelik ve çatışma kuralı, ölçülebilir bütçeler, faz × ilke matrisi, faz sonu kontrol listesi.
- **Yeni kurallar:** `06-performance.md` (ii) ve `07-frontend-design-quality.md` (iv).
- **Yeniden yazıldı:** `03-ux-accessibility.md` (iii) ve `01-security.md` (i).
- **Güncellendi:** `00-core.md` — 4 ilkenin öncelik sırası ve her yanıtta “4 ilke raporu” zorunluluğu.
- **13 faz dosyası:** Her fazda tekrarlanan genel bölümün yerine o faza özel **“4 Temel İlke Kontrolü”** bölümü yazıldı.
- Kural dosyalarının baştaki boş satırları silindi; bu boşluklar başlık bölümünün okunmasını bozuyordu.
