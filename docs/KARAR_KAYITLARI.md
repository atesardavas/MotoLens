# Karar Kayıtları

Bu belge, kabul edilen mimari kararları ve nedenlerini tutar. Karar değişirse eski kayıt silinmez; altına tarihli bir güncelleme yazılır. Henüz verilmemiş kararlar `docs/ACIK_KARARLAR.md` dosyasındadır.

**Karar tarihi:** 21.12.2026 (FAZ-00). Kullanıcı şunları açıkça onayladı: K-01 – K-05 (FAZ-00 başlangıç mesajı); K-06, K-01'in Storage'ı da kapsaması, T-1 – T-5, hesap silerken şifrenin yeniden istenmesi ve K-07 (FAZ-00 denetim düzeltmesi mesajı).

---

## K-01 — Analiz kayıtları kullanıcıya salt okunur

**Karar:** Kullanıcı `analyses` ve `analysis_images` tablolarında yalnızca kendi satırlarını **okuyabilir**. Ekleme, güncelleme ve silme yalnızca sunucuda, oturum ve sahiplik kontrolünden sonra yapılır. Storage için de aynısı geçerlidir: kullanıcı kendi dosyasını okuyabilir, doğrudan yazamaz ve silemez.

**Neden:** Supabase'in publishable (herkese açık) anahtarı gizli değildir. Kullanıcı bu anahtar ve kendi oturumuyla veritabanına uygulamayı atlayarak istek gönderebilir. Güncelleme izni olsaydı kendi raporuna sahte bir AI sonucu yazabilir ya da dosya kontrollerinden geçmemiş bir dosyayı Storage'a koyabilirdi.

**Nasıl:**
- RLS (Row Level Security: satır düzeyinde erişim kuralı) ile yalnızca `select` policy yazılır. Ayrıca `anon` ve `authenticated` rollerinden `insert`, `update`, `delete` yetkileri kaldırılır.
- Yazma işlemleri, Supabase secret anahtarını kullanan tek bir `server-only` modülden geçer.

**Bedeli:** Secret anahtar RLS'i atlar. Yani bu tablolarda **yazma** sırasında RLS ikinci savunma katmanı değildir. Yerine şunlar gelir: serviste zorunlu sahiplik kontrolü, bileşik foreign key (K-06) ve her yazma işlemi için negatif test.

**Uygulanacağı faz:** 03 (policy), 06 ve 07 (yazma servisleri), 09 (silme).

## K-02 — Fotoğraf yükleme yolu ve sınırları

**Karar:**
1. Fotoğraf tarayıcıda uzun kenarı ≤ 2048 px olacak şekilde küçültülür. Bu adım **zorunludur**.
2. Fotoğraflar bir route handler'a (sunucudaki API adresi) **tek tek** gönderilir. Server Action kullanılmaz.
3. Sunucu, dosya başına en fazla **4 MB** (4.194.304 bayt) kabul eder.

| Sınır | Değer | Nerede | Amacı |
|---|---:|---|---|
| Kullanıcının seçtiği kaynak dosya | ≤ 8 MB | Tarayıcı | Yalnızca UX; güvenlik kontrolü sayılmaz |
| Sunucuya gelen, küçültülmüş dosya | ≤ 4 MB | Sunucu | Asıl güvenlik sınırı |
| Fotoğraf adedi | ≤ 6 | Tarayıcı ve sunucu | Maliyet ve kötüye kullanım |

**Neden:** Vercel fonksiyonu varsayılan olarak 4,5 MB'tan büyük isteği `413` hatasıyla reddeder. Server Action'ın varsayılan sınırı 1 MB'tır. Sunucuda 8 MB kabul etme planı yerel ortamda çalışır, yayında çalışmazdı.

**Not:** Vercel 20 MiB'a kadar isteği "Public Beta" olarak sunuyor; ek ayar ve 4 GB bellekli fonksiyon istiyor. Beta olduğu için MVP bu özelliğe dayanmaz.

**Uygulanacağı faz:** 06.

## K-03 — AI işi MVP'de `after()` ile çalışır

**Karar:** Analiz isteği hemen yanıt döner. AI çağrısı Next.js `after()` ile, yanıt gönderildikten sonra aynı fonksiyonda sürer. Kuyruk sistemi MVP sonrasına kalır.

**Risk:** Next.js belgesi `after()` için "best-effort" der: iş yeniden denenmez, süre dolarsa veya sunucu durursa kesilir. Bu durumda kayıt sonsuza kadar `processing` kalabilir.

**Telafi:** Süresi geçen `processing` kaydı `failed` sayılır ve kullanıcıya "Tekrar dene" sunulur. Ayrıntı: `docs/MIMARI_OZET.md` → Bölüm 4.

**Uygulanacağı faz:** 07 (durum mantığı), 09 (geçmişte gösterim).

## K-04 — Şifre sıfırlama ve hesap silme MVP'ye girdi

**Karar:** Şifre sıfırlama FAZ-04'e, hesap silme (DB + Storage) FAZ-09'a eklendi.

**Neden:** Şifresini unutan kullanıcı hesabına dönemezdi. Hesap silme, `PROJE_BILGISI.md`'deki "kullanıcı verisini silebilir" ilkesinin ve KVKK hazırlığının gereğidir.

**Hesap silme sırası:** Önce kullanıcıdan şifresi yeniden istenir; yanlışsa hiçbir şey silinmez. Sonra Storage dosyaları Storage API ile silinir, ardından Auth kullanıcısı silinir ve DB kayıtları cascade (zincirleme silme) ile temizlenir. Dosyalar silinemezse hesap silinmez; kullanıcı yeniden deneyebilir. Supabase, Storage'da dosyası olan kullanıcının silinemeyebileceğini belirtiyor.

## K-05 — Fotoğraf gizliliği ve yurt dışına aktarım

**Karar:**
- FAZ-07'de yalnızca kullanıcının **kendi** veya **izinli** fotoğrafları kullanılır. İlan sitelerinden izinsiz fotoğraf alınmaz.
- Fotoğraflarda plaka, yüz veya adres olabilir ve fotoğraflar yurt dışındaki bir AI servisine gidebilir. Bu bilgi yüklemeden önce kullanıcıya açıkça yazılır.
- Gerçek kullanıcı kabul edilmeden önce KVKK (Kişisel Verilerin Korunması Kanunu) için uzman görüşü alınır.

**Uygulanacağı faz:** 06 (yükleme ekranı metni), 07 (sağlayıcı seçimi ve test fotoğrafları), 11 (uzman görüşü).

## K-06 — Belgelerdeki çelişkilerin çözümü

| Konu | Eski durum | Karar |
|---|---|---|
| Sahip sütunu | `owner_id` ve `user_id` karışık | Her yerde `owner_id` |
| Küçültme | Bir belgede opsiyonel, diğerinde zorunlu | Zorunlu (K-02) |
| JS bütçesi ölçümü | `next build` çıktısı | Next.js 16 bu bilgiyi kaldırdı. Yeni yöntem: `docs/PERFORMANS_VE_UX_HEDEFLERI.md` → "İlk yükleme JS ölçümü" |
| Özel fotoğraf gösterimi | `next/image` optimizasyonu | `unoptimized` + sunucuda üretilen küçük önizleme. Optimize edilen kopya varsayılan 4 saat önbellekte kalırdı; signed URL ise en fazla 10 dakika yaşar |
| Oturum çerezi | Kural `HttpOnly` istiyor, `@supabase/ssr` varsayılanı `httpOnly: false` | `cookieOptions` ile `httpOnly: true` ve üretimde `secure: true` ayarlanır |
| Sahiplik tutarlılığı | "Policy basit olsun" ile "ilişki de kontrol edilsin" | Policy basit kalır. İlişkiyi bileşik foreign key (iki sütunlu bağ) korur: `(analysis_id, owner_id)` ve `(motorcycle_id, owner_id)` |
| Analiz durumu | Fotoğraf yüklenirken geçerli durum yok | `draft` (taslak) eklendi |
| ESLint | Sürüm sabit değil | **9.x**. `eslint-plugin-jsx-a11y` 6.10.2 en fazla ESLint 9'u destekliyor. Risk: `docs/ACIK_KARARLAR.md` → A-21 |
| Supabase anahtarları | `anon` / `service_role` | Publishable (`sb_publishable_…`) / secret (`sb_secret_…`) |
| LCP görseli | `priority` | `preload` (Next.js 16'da `priority` eskidi) |

## K-07 — Deneme yayını, test araçları ve CI FAZ-01'de

**Karar:**
- Vercel'e ilk deneme yayını FAZ-01'in sonunda yapılır (A-04). Üretim yayını FAZ-11'de kalır.
- Vitest ve Playwright kurulumu ile CI (her push'ta GitHub'ın kontrolleri otomatik çalıştırması) FAZ-01'e eklenir (A-05).

**Neden:** Yayın sorunları erken görülür. FAZ-02 Playwright ekran görüntüsü, FAZ-03 erişim testi ister; kurulum daha önce hiçbir fazda yazmıyordu.

**Sınır:** Deneme yayınında gizli anahtar, gerçek kullanıcı verisi ve gerçek kullanıcı bulunmaz (K-05).

---

## K-08 — Karanlık tema MVP'de

**Karar (21.12.2026, FAZ-02):** Kullanıcı "Karanlık tema olsun" dedi. A-23 kapandı.

**Uygulama ayrıntısı (Claude'un seçimi):** Tema cihazın ayarını izler (`prefers-color-scheme`); tercih bildirmeyen cihazda açık tema görünür. Uygulama içinde ayrı bir düğme yoktur. *(FAZ-15'te değişti: düğme eklendi, seçim yoksa cihaz ayarı geçerlidir → K-67.)*

**Neden bu yol?** Ek JavaScript, çerez veya kayıt gerekmez; sayfa açılırken yanlış renk parlamaz. Düğme istenirse tercihin saklanması gerekir; bu ayrı bir karardır.

**Sonucu:** Her yeni renk iki temada da tanımlanır ve kontrast testinden geçer. UI fazlarında ana ekranların karanlık görüntüsü de alınır.

## K-09 – K-13 — Veri modeli kararları

**Karar (22.12.2026, FAZ-03):** Kullanıcı A-08 – A-12 önerilerini onayladı.

| No | Karar | Neden ve uygulama |
|---|---|---|
| K-09 (A-08) | İstek sınırı sayacı Postgres tablosundadır | Ek servis gerekmez. Tablo API'ye kapalıdır; sayma ve kontrol tek komuttadır. Süresi dolan sayaç silinir. Sınır değerleri açık kalır (A-19) |
| K-10 (A-09) | Ek idempotency anahtarı şimdilik yok | Test: aynı anda 10 başlatma isteğinden 1'i başarılı. Geç gelen eski sonuç, `updated_at` karşılaştırmasıyla ek sütun olmadan reddedildi. FAZ-07 bu yöntemi gerçek AI akışında doğrular |
| K-11 (A-10) | AI maliyeti ve token sayısı kaydedilir | `input_tokens`, `output_tokens`, `cost_usd`; kaydın bütün denemelerinin toplamı. **Varsayım:** birim USD'dir; sağlayıcı seçilince (A-18) doğrulanır |
| K-12 (A-11) | Önizleme yolu ayrı sütundadır | `analysis_images.preview_path`, zorunlu ve benzersiz |
| K-13 (A-12) | Motosiklet silme: `on delete restrict` + sunucuda sıralı silme | Cascade olsaydı analizler sunucu çalışmadan silinir, fotoğraflar sahipsiz kalırdı. Sıra: Storage dosyaları → analizler → motosiklet. Hesap silmede cascade (K-04) bu kuralla birlikte çalışır; test edildi |

## K-14 – K-22 — Kimlik doğrulama kararları

**Dayanak (22.12.2026, FAZ-04):** Kullanıcı önceki oturumda şunu yazdı: "bana çoğu şeyi sormayı bırak ve direkt uygula gerçekten bensiz yapamayacağın bir şey varsa sor". Aşağıdaki kararlar tek tek onaylanmadı; belgelerdeki öneriler bu söze dayanarak uygulandı. Hepsi geri alınabilir.

| No | Karar | Neden ve uygulama |
|---|---|---|
| K-14 (A-06) | Backend kuralı server action'larda da yüklenir | `04-backend-data.md` → `actions.ts`, `src/app/auth`, `src/proxy.ts` |
| K-15 (A-17) | E-posta yerelde test kutusuna düşer; yayındaki servis FAZ-11'de kurulur | O zamana kadar yayında yalnızca Supabase proje ekibinin adresine e-posta gider |
| K-16 (A-30) | Giriş, kayıt ve profil formlarında ek form paketi yok | `ActionForm` + `Field`; sunucuda Zod zorunlu. FAZ-05'te yeniden bakılır |
| K-17 (A-19'un ilgili satırı) | 15 dakikada 5 deneme | Giriş: e-posta + ağ başına 5. E-posta gönderen işlemler (kayıt, sıfırlama, yeniden gönderme): adres başına toplam 5. **Claude'un eki:** ağ (IP) başına 30, girişte ayrıca e-posta başına 30; profil ve yeni şifre kaydı kullanıcı başına 30. E-posta başına sayaç yalnızca dar sayaçlar izin verince artar: tek ağdan yapılan denemeler hesabı kilitleyemez, sahibi başka ağdan girebilir |
| K-18 (A-25) | E-posta bağlantıyla doğrulanır, giriş için zorunludur | Bağlantı 1 saat geçerli, tek kullanımlık |
| K-19 (A-28) | CSP'de `'unsafe-inline'` yerine nonce (her yanıta özel kod) | Bütün sayfalar her istekte sunucuda üretilir. `style-src` için `'unsafe-inline'` kaldı; script çalıştırmaz |
| K-20 (A-29) | JS sınırı 170 KB kalır | Formlu sayfalar 153–158 KB ölçüldü |
| K-21 (A-31) | Şifre en az 8 karakter | Kural Supabase Auth ayarındadır; form aynı kuralı anlatır |
| K-22 | Geri alınabilir konularda sorulmadan öneri uygulanır | Para harcama, veri silme ve güvenliği gevşetme bu kapsamda değildir; yine sorulur |

## K-23 – K-26 — Motosiklet kaydı kararları

**Dayanak (22.12.2026, FAZ-05):** K-22. Tek tek onaylanmadı; hepsi geri alınabilir.

| No | Karar | Neden ve uygulama |
|---|---|---|
| K-23 (A-30) | Motosiklet formunda da ek form paketi (React Hook Form) yok | 10 alanlı form `ActionForm` + `Field` ailesiyle çalıştı: alan hatası, yazılanların korunması, JavaScript'siz gönderim. Paket yalnızca JS boyutunu artırırdı |
| K-24 | Form sınırları: yıl 1900 – gelecek yıl; km 0–999.999; fiyat 1–99.999.999, kuruşsuz; marka ve model 60, not 2000 karakter; para birimi TRY, EUR, USD | **Varsayım.** Veritabanı sınırları daha geniştir (`docs/VERITABANI.md` Bölüm 3) ve değişmedi; yeni migration gerekmedi. Zorunlu alanlar: tür, marka, model, yıl |
| K-25 | İlan bağlantısında IP adresi, yerel ad (`localhost`, `.local`, `.internal` …) ve kullanıcı adı/şifre taşıyan adres reddedilir | Sunucu bağlantıyı zaten hiç açmaz (T-17); bu, ek önlemdir |
| K-26 | Silme düğmesi yalnızca kayıt ayrıntısındadır, listede yoktur | Kullanıcı neyi sildiğini görür, yanlış dokunma azalır, liste sayfasına ek JavaScript inmez |

## K-27 – K-31 — Fotoğraf yükleme kararları

**Dayanak (22.12.2026, FAZ-06):** K-22. Tek tek onaylanmadı; hepsi geri alınabilir.

| No | Karar | Neden ve uygulama |
|---|---|---|
| K-27 (A-13) | Taslak otomatik silinmez. Aynı motosiklet yeniden seçilince yarım kalan taslak açılır. Bir motosikletin aynı anda en fazla bir taslağı olur | Fotoğraflar kaybolmaz, taslaklar birikmez. Aynı anda gelen iki istekte de geçerlidir: veritabanı ikinci taslağı reddeder, uygulama var olanı açar (`analyses_one_draft_per_motorcycle_idx`). Geçmişte "Devam et / Sil" FAZ-09'dadır |
| K-28 (A-19'un ilgili satırı) | Fotoğraf yükleme kullanıcı başına saatte 30 dosya. Fotoğraf silme ve taslak açma ayrı ayrı 15 dakikada 30 | Reddedilen dosya da sayılır; sayaç dosya okunmadan önce artar |
| K-29 (A-26) | Küçültülen fotoğraf 4 MB'ı aşarsa bir kez daha düşük kaliteyle (0,9 → 0,7) sıkıştırılır; yine aşarsa gönderilmez ve nedeni yazılır | Kullanıcının elle küçültmesi gerekmesin |
| K-30 | Sunucu görseli `sharp` ile yeniden kodlar. Saklanan iki dosya da WebP'dir: tam boy (kalite 85) ve 640 px önizleme (kalite 70) | `sharp` zaten Next.js ile kuruluydu; doğrudan bağımlılık yapıldı, yeni dosya inmedi. Yalnızca sunucudadır, tarayıcıya inmez. Metadata'yı kendiliğinden yazmaz |
| K-31 | "Yalnızca taslakta değişir" kuralı veritabanında da korunur (`require_draft_analysis` tetikleyicisi) | Yazmada RLS ikinci katman değildir (K-01). Yükleme sürerken analiz başlatılırsa da kayıt eklenmez |

## K-32 – K-39 — Analiz servisi kararları

**Dayanak (23.12.2026, FAZ-07):** K-22. Tek tek onaylanmadı; hepsi geri alınabilir. Sağlayıcı ve bütçeyi kullanıcı seçti (K-39).

| No | Karar | Neden ve uygulama |
|---|---|---|
| K-32 | Başlatmanın bütün kontrolleri tek veritabanı işlemindedir (`start_analysis`). Fotoğraf silinirken önce "siliniyor" işareti (`deleting_at`) yazılır | İki istekten biri başlatır; reddedilen istek günlük hakkı harcamaz. İşaretli fotoğraf varken analiz başlamaz, analiz başladıysa dosyaya dokunulmaz. Dosya silinemezse işaret kalır; kullanıcı silmeyi tamamlayınca başlatabilir |
| K-33 (A-19) | Kullanıcı başına günde 5, aynı anda 1; bütün uygulamada günde 20 analiz. Çağrı başına 60 sn, en fazla 2 deneme, 8.000 çıkış token'ı. Takılma süresi 5 dakika, `maxDuration` 180 sn. Ayrıca 15 dakikada 30 başlatma denemesi | Değerler `src/lib/server/ai/limits.ts` içindedir. Gün UTC'ye göre döner (Türkiye'de 03.00). **Günde 20, A-02 yanıtlanınca yeniden hesaplanır:** analiz başına $0,10 ile ayda $60 eder |
| K-34 (A-14) | `photo_index` 0'dan başlar. Kategoriler: `visible_damage`, `wear`, `corrosion`, `leak`, `tire`, `missing_or_modified_part`, `other`. Motosiklet görünmüyorsa `motorcycle_visible: false`; sonuç yalnızca bulgusuz "yetersiz kanıt" olabilir | "Motosiklet yok" geçerli bir sonuçtur; hata sayılsaydı kullanıcı aynı fotoğraflarla yeniden ücret doğururdu |
| K-35 (A-15) | "Ekspertiz değildir" metni AI'dan istenmez, uygulamada sabittir. Motor içi, fren/ABS, elektronik, şasi ve kilometre "değerlendirilemez" listesine sunucuda eklenir | AI bu sınırları atlayamaz |
| K-36 | Sağlayıcıya fotoğraflar, tür, marka, model, yıl, km, motor türü ve kullanıcının notu gider. Fiyat, ilan bağlantısı ve kimlik gitmez. Yükleme ekranındaki bilgi buna göre düzeltildi | En az veri. Not, talimat değil veri olarak gönderilir (T-08) |
| K-37 | Sahte sağlayıcı (`AI_PROVIDER=mock`) yalnızca yerel veritabanıyla çalışır; sonucunda "SAHTE SONUÇ (mock)" yazar. Sağlayıcı ayarlı değilse "Analizi başlat" kapalıdır | Sahte rapor yayına giremez |
| K-38 | Kapsam ödev teslimine göre daraltıldı: `docs/ODEV_PLANI.md`. FAZ-12, özel e-posta servisi, service worker ve KVKK uzman görüşü ödevden sonraya kaldı | Kullanıcı 23.12.2026'da uygulamayı yayımlamayacağını, yalnızca hocaya göstereceğini söyledi. Hangi işin erteleneceği Claude'un seçimidir. Gerçek kullanıcı kabul edilmez (K-05 sürer) |
| K-39 (A-02, A-18) | Sağlayıcı: Google Gemini, ücretsiz katman, `gemini-3.5-flash-lite` (`AI_MODEL` ile değişir). Neden: `docs/AI_DENEME_SONUCU.md`. 27.12.2026 denemesinde `gemini-3.8-flash` yanıt vermedi veya hata döndürdü. Bütçe 0; projede faturalandırma açılmaz | Kullanıcı 23.12.2026'da "gemini ücretsiz bağla" dedi. Ücretsiz katmanda gönderilenleri Google çalışanları inceleyebilir: motosiklet notu gönderilmez (K-36 değişti), ekranda yazar, yalnızca kendi fotoğrafları kullanılır. Başkalarına açılırsa ücretli katman gerekir. Günlük uygulama sınırı 20 yerine 10 (K-33 değişti): forumda günde yaklaşık 20 istek yazıyor, bir analiz en fazla 2 istek yapar. Resmi paket kurulmadı; Google'ın OpenAI uyumlu adresine tek HTTPS isteği yetti; bu adres anahtarı standart `Authorization: Bearer` başlığıyla kabul eder |

## K-40 – K-45 — Rapor ekranı kararları

**Dayanak (27.12.2026, FAZ-08):** K-22. Tek tek onaylanmadı; hepsi geri alınabilir.

| No | Karar | Neden ve uygulama |
|---|---|---|
| K-40 (A-07) | Kontrol listesi yalnızca gösterilir; işaretlenmez ve kaydedilmez | Kaydetmek yeni veri alanı ister; ödev şartlarında yok |
| K-41 | Fotoğraf kalitesi "zayıf" iken AI "düşük risk" yazdıysa ekranda "Yetersiz kanıt" görünür. Orta ve yüksek risk değişmez. Kayıt değiştirilmez | Yetmeyen fotoğraf güven vermesin; uyarı da gizlenmesin |
| K-42 | Kayıtlı rapor her okunuşta yeniden doğrulanır; bozuksa gösterilmez ve yeni analiz önerilir. Sınır listesinde en fazla 17 madde (12 + 5 sabit) kabul edilir; sabit maddeler eksikse eklenir. Bulgular önem sırasıyla gösterilir, "belirsiz" düşükten önce gelir | Yarım veya HTML içeren kayıt ekrana ulaşmaz |
| K-43 | Tam boy fotoğraf `GET /api/analyses/[id]/images/[imageId]` adresinden, yalnızca tıklanınca açılır; adres sahipliği denetleyip en fazla 10 dakikalık bağlantıya yönlendirir | Sayfaya tam boy bağlantı yazılmaz; sayfa uzun süre açık kalsa da büyütme çalışır |
| K-44 | Genel sonuç "Yetersiz kanıt" iken AI kanıt kalitesine "iyi" yazdıysa ekranda "Fotoğraflar net, ama genel sonuç için yetmiyor" görünür; motosiklet yoksa "Fotoğraflar net, ama motosiklet görünmüyor". Kayıt değiştirilmez | "Yetersiz kanıt" ile "net ve yeterli" yan yana çelişirdi (denetim bulgusu) |
| K-45 | Geniş ekranda fotoğraf sütunu kaydırırken sabit durmaz | Sütun ekrandan uzunsa bulgudan gidilen fotoğraf ekran dışında kalıyordu (denetim bulgusu). Karşılığında bulgular okunurken fotoğraflar yukarıda kalır; her bulguda küçük önizleme vardır |

## K-46 — Olağan adımlar sorulmadan yapılır

**Karar (28.12.2026):** Kullanıcı şunu yazdı: "bana sürekli sorma otomatik olarak yapman gereken şeyleri yap ve devam et". Denetim oturumu açma, bulguları düzeltme, denetim `GEÇİŞE HAZIR` deyince PR açma, kontroller geçince `main`'e birleştirme ve sıradaki fazın oturumunu açma için ayrıca onay istenmez.

**Sınır:** K-22'deki istisnalar sürer: kullanıcısız yapılamayan iş, para harcama, veri silme ve güvenliği gevşetme sorulur. Buluttaki veritabanı veya yayın ayarını değiştirmek de sorulur (Claude'un seçimi; kullanıcı isterse kaldırır). Denetim yine ayrı oturumda yapılır; denetimsiz kod birleştirilmez.

## K-47 – K-51 — Geçmiş ve silme kararları

**Dayanak (28.12.2026, FAZ-09):** K-22. Tek tek onaylanmadı; hepsi geri alınabilir.

| No | Karar | Neden ve uygulama |
|---|---|---|
| K-47 | Tamamlanmamış analiz silinirken önce `failed` + `deleting` olarak işaretlenir, sonra dosyalar, en son kayıt silinir. Çalışan analiz de silinebilir | İşaretli kayda fotoğraf eklenmez, geç gelen AI sonucu yazılmaz (K-10), "Tekrar dene" sunulmaz. Dosyalar silinemezse kayıt "Silme yarım kaldı" diye görünür ve yeniden silinir. Tamamlanmış rapor işaretlenmez: hiçbir işlem onu değiştirmez, silinemezse olduğu gibi kalır. Yeni sütun ve migration gerekmedi |
| K-48 | "Sil" düğmesi geçmişte her satırda ve analizin kendi sayfasındadır; panelde yoktur | Akış 2.7 ikisini de ister. Motosiklette düğme yalnızca ayrıntıda kalır (K-26) |
| K-49 | Motosiklet silinince varsa bütün analizleri de silinir; onay penceresi bunu yazar | K-13'teki sıralı silme. FAZ-05'teki "önce analizleri sil" engeli kalktı. Silme sırasında yeni analiz açılırsa veritabanı yine reddeder |
| K-50 | Hesap silerken şifre 15 dakikada 5 kez denenebilir (kullanıcı başına) | Açık bırakılmış oturumla şifre denenemesin (K-17 ile aynı sınır) |
| K-51 | Günlük analiz sınırı "Yeni analiz başlat" düğmesinde önceden gösterilmez; başlatırken yazılır | Sayaç yalnızca başlatırken okunur; prototipteki kapalı düğme kaldırıldı. Taslak hazırlamak sınıra bağlı değildir |

## K-52 – K-54 — Test ve denetim kararları

**Dayanak (28.12.2026, FAZ-10):** K-22. Tek tek onaylanmadı; hepsi geri alınabilir.

| No | Karar | Neden ve uygulama |
|---|---|---|
| K-52 | `start_analysis`, `error_code = 'deleting'` olan kaydı reddeder; hak harcanmaz | Silme işareti, servisin kontrolü ile veritabanı işlemi arasına düşerse analiz yeniden başlıyordu (FAZ-09 denetimi). Migration kullanıcı onayıyla 28.12.2026'da buluta uygulandı |
| K-53 | Yükleniyor ekranında gerçek başlık, açıklama ve veri istemeyen bilgi bölümleri görünür; yalnızca veri yeri iskelettir. Buradaki başlık `h1` değildir | İskelet çizilince React asıl içeriği yaklaşık 300 ms bekletiyor; ana metin bu yüzden geç geliyordu. Metinler tek yerdedir: `src/app/(uygulama)/page-intros.ts` |
| K-54 | İstek sınırı testleri, 15 dakikalık dilimin bitmesine 30 saniyeden az kaldıysa yeni dilimi bekler | Denemeler iki dilime bölünürse test yanlışlıkla başarısız olur. Uygulamadaki sınır değişmedi |

## K-55 – K-59 — Yayın kararları

**Dayanak (28.12.2026, FAZ-11):** K-22. K-59 dışında tek tek onaylanmadı; hepsi geri alınabilir.

| No | Karar | Neden ve uygulama |
|---|---|---|
| K-55 | Ana ekrana eklenen uygulama `/panel` ile açılır; service worker yoktur | Oturum yoksa panel girişe yönlendirir. Service worker olmadığı için özel veri cihazda önbelleğe düşmez (T-15); çevrimdışı ekran ertelendi (K-38) |
| K-56 | Supabase ve AI değişkenleri Vercel'de yalnızca Production'a girilir | Deneme (preview) yayınları canlı veriye ve AI hakkına dokunmaz. Bedeli: preview adresinde giriş çalışmaz |
| K-57 | `/gizlilik` sayfası verinin nereye gittiğini sade anlatır; hukuki aydınlatma metni olmadığını ve uzman görüşü alınmadığını kendisi yazar | Sayfa FAZ-00 ekran listesinde bu faza planlanmıştı. Uzman görüşü ertelendi, gerçek kullanıcı kabul edilmez (K-05, K-38) |
| K-58 | Yayın denemesi ayrı komuttur (`npm run test:canli`), CI'da çalışmaz; hesap bilgisi yalnızca ortam değişkeninden okunur | Canlı hesap bilgisi depoya veya GitHub'a konmaz; her push AI hakkı harcamaz |
| K-59 (A-20) | Vercel fonksiyonları İrlanda'da çalışır (`dub1`); kullanıcı 28.12.2026'da onayladı | Veritabanı da İrlanda'da; her sorgu okyanusu geçmez. Ücretsiz planda tek bölge seçilebilir. Ayar `vercel.json` içindedir, `main`'e birleşince geçerli olur |

## K-60 — Telefon denemesi yapılmadan kapanış

**Karar (29.12.2026, kullanıcı):** Gerçek telefonda kamera, galeri ve ana ekrana ekleme denenmedi; kullanıcı bunları beklemeden devam edilmesini istedi. Alan adı sorusunun (A-03) hocaya sorulmasını da gerekli görmedi; teslimde `*.vercel.app` adresi kullanılır.

**Sonuç:** Bu üç deneme "geçti" sayılmaz, "denenmedi" diye yazılır. Fotoğraf seçimi yalnızca telefon boyutunda taklit edilen tarayıcıda (`foto.spec.ts`, 360 px) ve canlıda bilgisayardan denendi. Risk: telefonda kamera sorunu veya hocanın alan adını yetersiz bulması gösterimde ortaya çıkabilir.

**Ek (29.12.2026):** Kullanıcı sonradan telefonda giriş, rapor, fotoğraf ekleme, taslak silme ve çıkışı denedi ve "çalıştı" dedi. Fotoğrafın kamerayla mı galeriden mi eklendiği bilinmiyor; ana ekrana ekleme denenmedi.

## K-61 — Canlıda yapılmayan hız ölçümleri

**Karar (29.12.2026, K-22; tek tek onaylanmadı):** Yayında Lighthouse ölçümü ve oturumlu sayfaların LCP ölçümü ödevden sonraya kaldı.

**Neden:** Vercel, bu oturumun otomatik tarayıcısına bazı dosyaları 403 ile kapattı; oturumlu ölçüm ayrıca hesap şifresi ister. Yerine herkese açık iki sayfanın canlı LCP'si ölçüldü (en çok 996 ms), oturumlu sayfalar yerelde yavaş veritabanıyla denendi.

**Risk:** Oturumlu sayfalar canlıda hedeften (2,5 sn) yavaşsa bilinmiyor. İsteyen `npm run test:canli` ile kendi bilgisayarında ölçebilir.

**K-17'ye ek:** Analiz silme kullanıcı başına 15 dakikada 30 işlemdir. Motosiklet ekleme, düzenleme ve silme kullanıcı başına 15 dakikada toplam 30 işlemdir.

**K-04'e ek:** Yeni şifre, e-postadaki bağlantı açıldıktan sonra 15 dakika içinde belirlenir ve diğer cihazların oturumu kapanır (Claude'un seçimi).

## K-62 — "Far ışığı" tasarımı ve hareket kuralı

**Karar (29.12.2026, kullanıcı):** Üç hareketli önizlemeden "Far ışığı" seçildi: "far ışığı güzel ama garaj tasarımın motor gelişi animasyonu güzel bu tarz animasyonlardan genel tasarımda ekle far ışığı tasarımı kalsın". Önizleme: https://claude.ai/artifact/3nsugYxymw7BBKJDcjJ68M (yalnızca kullanıcıya açık)

**Değişen kural:** Eskiden yalnızca anlam taşıyan 150–250 ms'lik geçişlere izin vardı. Artık bir kez oynayan sahne hareketleri de vardır (`.claude/rules/07`, `docs/DORT_TEMEL_ILKE.md` Bölüm 5). Değişmeyen: `prefers-reduced-motion`, sürekli dönen öğe yasağı, metnin görünmez başlamaması.

| Ayrıntı (Claude'un seçimi, K-22) | Neden? |
|---|---|
| Hareketin tamamı CSS'tir; paket ve istemci bileşeni eklenmedi | JS payı çok dardır (K-20) |
| Sayfa girişi `template.tsx` ile yapılır | İskeletten içeriğe geçişte yeniden oynamaz |
| Sayfa en çok 12 px yana kayar, metin ekran dışına taşmaz | Taşarsa tarayıcı ana içeriği hareket bitince boyanmış sayar; veritabanını bekler gibi ölçüldü (1.031 ms) |
| Satır yükseklikleri tam pikseldir | İskelet ile asıl metin aynı boyda boyanır; yarım piksel fark LCP'yi geciktiriyordu |
| Yazı tipi Archivo (tek değişken dosya); Barlow kalktı | Seçilen önizlemenin yazısı; başlık aynı dosyanın geniş kesimidir |
| Fotoğraf ekranında seçim alanı gizlilik kutusunun üstündedir; alanın içinde kısa uyarı vardır | Seçim ilk ekranda görünür; "Google'a gönderilir" ve "izinli" bilgisi seçmeden önce yine okunur |
| Scooter eklenince motosiklet sahnesi gösterilmez. İstisna: bekleme ekranı ve boş durumlar araç türüne bakmaz | Çizim motosiklettir; yeni kaydın kendisi sanılmasın. Bekleme ekranında çizim uygulamanın genel sahnesidir; türü öğrenmek veri sorgusunu değiştirirdi |

## K-63 — FAZ-12'den yalnızca karşılaştırma teslime giriyor

**Karar (29.12.2026, kullanıcı):** Topluluk ve piyasa ertelendi. İki motosikleti karşılaştırma, FAZ-13 bittikten sonra ayrı oturumda yapılır. K-38'in FAZ-12 maddesi yalnızca bu kısım için değişti.

**Risk:** Teslim (5 Ocak 2027) tehlikeye girerse ilk bırakılacak iş budur.

## K-64 — Karşılaştırma ekranının kuralları

**Karar (29.12.2026, FAZ-12):** Kapsamı kullanıcı belirledi (K-63); aşağıdaki ayrıntılar Claude'un seçimidir (K-22).

| Ayrıntı | Neden? |
|---|---|
| Seçim iki adımlı bağlantıyla yapılır: `/analizler/karsilastir`, `?ilk=`, `?ilk=&ikinci=` | JavaScript'siz çalışır, geri tuşu önceki adıma döner, seçim liste sayfaları arasında kaybolmaz |
| Listede her motosiklet bir kez, en son tamamlanan raporuyla vardır | İki motosiklet karşılaştırılır, aynı motosikletin iki raporu değil. Adres elle yazılırsa ikinci seçime dönülür |
| Puan, kazanan, sıralama ve renkle "daha iyi" vurgusu yoktur | Fotoğraf farkı motosiklet farkı sanılmasın |
| Tamamlanmamış veya bozuk rapor karşılaştırılmaz | Yarım bilgiyle karşılaştırma yanıltır |
| Kanıt yetersizse, fotoğraf sayısı veya kanıt kalitesi farklıysa ya da ikisinin de fotoğrafı tam yeterli değilse "Bu karşılaştırma sınırlı" ve nedeni yazar | Az fotoğrafta az bulgu, az sorun demek değildir |
| Klasörde `loading.tsx` yoktur | Bulunamayan kayıt gerçek 404 dönsün (rapor sayfasıyla aynı) |

## K-65 — Çok bilinen şifreler reddedilir

**Karar (29.12.2026, Claude, K-22):** Kayıtta ve yeni şifrede `12345678`, `parola123`, `Galatasaray1905` gibi şifreler, tek düze diziler ve e-postanın adı kabul edilmez. Kontrol sunucudadır: `src/lib/server/common-password.ts`.

**Neden:** Son güvenlik taramasında, yalnızca 8 karakter şartının bunlara izin verdiği görüldü. Supabase'in sızdırılmış şifre denetimi ücretli plandadır; dış bir servise sormak yeni bir üçüncü taraf eklerdi.

**Sınırı:** Liste küçüktür, sızdırılmış bütün şifreleri kapsamaz. Var olan şifreler etkilenmez; giriş ekranında denetlenmez.

## K-66 — Yönetici paneli

**Karar (29.12.2026, kullanıcı):** Hoca admin paneli istedi, ayrıntı vermedi. Yönetici yalnızca özet bilgileri görür (e-posta, tarihler, sayılar, durumlar); fotoğraf, rapor ve not görmez. Hesap kapatıp açabilir, silemez. "MVP'de yönetici paneli yoktur" kararının yerini alır.

| Ayrıntı (Claude'un seçimi, K-22) | Neden? |
|---|---|
| Yetki Supabase'in `app_metadata` alanındadır ve her yönetici isteğinde yeniden okunur | Kullanıcı bu alanı değiştiremez; veritabanı değişikliği gerekmez; alınan yetki hemen geçersiz olur |
| Yetkisi olmayan herkes 404 görür | Panele yönlendirme veya ad gösterilmez. Teknik ayrıntıdan varlığı anlaşılabilir; koruma gizliliğe değil, sunucudaki yetki denetimine dayanır |
| `/yonetim`, korunan sayfa listesine (`routes.ts`) eklenmez | Eklenseydi oturumsuz ziyaretçi girişe yönlenir, panel belli olurdu. Sonuç: oturumu biten yönetici de 404 görür ve yeniden giriş yapar |
| Sayfa başlığı da yetkiden sonra yazılır | Sabit başlık 404 yanıtında "Yönetim paneli" yazıyordu (testle bulundu) |
| Yönetici hesapları panelden kapatılamaz | Yönetici kendini veya diğerini kilitlemesin |
| Kapatma süresi 10 yıldır | Supabase süresiz seçenek sunmuyor |
| Profil sayfasındaki açıklama "Hesabının bilgileri ve ayarları" oldu | "Yalnızca sen görürsün" artık doğru değildi; yönetici e-postayı görür |
| Panelde yetki verme ekranı yoktur | Ele geçirilen bir yönetici hesabı yeni yönetici oluşturamasın |

## K-67 — Tanıtım içeriği, tema düğmesi ve üç çizgi menü

**Karar (29.12.2026, kullanıcı):** Site düz ve boş bulundu. Tasarım ve içerik zenginleştirilir; karanlık mod düğmesi ve üç çizgi menü eklenir. K-08'in "uygulama içinde ayrı bir düğme yoktur" ayrıntısının yerini alır.

| Ayrıntı (Claude'un seçimi, K-22) | Neden? |
|---|---|
| Örnek rapor, alım rehberi ve hakkında ayrı sayfalardır | Ana sayfa uzamadan incelenecek içerik olur |
| "Far ışığı" yönü korunur | Kullanıcı seçmişti (K-62); sorun yön değil, içeriğin azlığı |
| Uydurma yorum, sayı ve puan konmaz | Yanıltıcı olur; site okul ödevidir |
| Tema tercihi çerezde durur | Sayfa ilk açılışta doğru temayla gelir |

## K-68 — Kullanım kılavuzu

**Karar (29.12.2026, kullanıcı):** Hoca kullanım kılavuzu istedi ve deponun genel bağlantısını kullanacak. `KULLANIM_KILAVUZU.md` kök dizinde durur, README'nin başından bağlantı verilir. FAZ-15 beklenmeden, yalnızca belge içeren PR 22 ile `main`'e gönderildi; o sürüm yayındaki eski tasarımı, FAZ-15 sürümü yeni tasarımı anlatır.

## Bu kararlardan türeyen ayrıntılar

Bunları FAZ-00 oturumunda Claude önerdi; yukarıdaki kararların uygulanabilmesi için gerekliydi. Kullanıcı T-1 – T-5'i denetim düzeltmesinde onayladı.

| No | Ayrıntı | Dayanağı |
|---|---|---|
| T-1 | 8 MB, kaynak dosya sınırı olarak kaldı. Sunucuya ulaşan dosya 4 MB ile sınırlı | K-02'de netleştirilmesi istendi |
| T-2 | Yalnızca `processing` değil, takılı kalan `pending` kaydı da `failed` sayılır | `after()` hiç başlamazsa kayıt `pending` kalır (K-03) |
| T-3 | MVP'de tarayıcıda Supabase istemcisi kullanılmaz; veriye sunucudan erişilir | `HttpOnly` çerezi tarayıcıdaki JavaScript okuyamaz (K-06) |
| T-4 | "Fotoğraflarınız yalnızca size görünür" metni değiştirildi; AI servisine gönderildiği eklendi | K-05: eski metin yanıltıcı olurdu |
| T-5 | Fotoğraf ekleme ve silme yalnızca `draft` durumunda yapılır | Analiz edilen fotoğraflar rapordan sonra değişmemeli |

## Doğrulama kaynakları (21.12.2026)

**Doğrudan incelenen resmi paketler** (geçici klasörde okundu, projeye kurulmadı):

| Bilgi | Kaynak |
|---|---|
| `First Load JS` kaldırıldı, `priority` eskidi, görsel önbelleği 4 saat, `after()` best-effort, Server Action sınırı 1 MB | `next@16.5.3` paketinin içindeki resmi belgeler (`dist/docs`) |
| Varsayılan `httpOnly: false` | `@supabase/ssr@0.12.7` → `dist/main/utils/constants.js` |
| jsx-a11y en fazla ESLint 9; `eslint-config-next` TypeScript `<6.1.0` istiyor | npm kayıtlarındaki `peerDependencies` |

**Arama ile doğrulananlar.** Bu ortamın ağ izni `supabase.com`, `vercel.com` ve `eslint.org` sayfalarını doğrudan açmaya yetmedi. Bilgiler bu resmi sitelerin arama sonuçlarından alındı; ilgili fazda sayfa açılarak yeniden kontrol edilmelidir.

| Bilgi | Kaynak |
|---|---|
| Eski Supabase anahtarları 2027 başında kaldırılıyor, kesin gün yok; yeni projelerde `anon`/`service_role` sunulmuyor | https://supabase.com/docs/guides/getting-started/migrating-to-new-api-keys |
| Vercel istek sınırı 4,5 MB (20 MiB beta); Hobby planında en fazla 300 sn | https://vercel.com/docs/functions/limitations |
| Node.js 26 Vercel'de varsayılan sürüm | https://vercel.com/docs/functions/runtimes/node-js/node-js-versions |
| ESLint 9 desteği 06.08.2026'da bitti | https://eslint.org/version-support/ |
| Supabase'in hazır e-posta servisi saatte 2 mesaj ve yalnızca ekip adresleri | https://supabase.com/docs/guides/auth/auth-smtp |
| Dosyalar Storage API ile silinmeli | https://supabase.com/docs/guides/storage/management/delete-objects |
| `*.vercel.app` adreslerinde otomatik sertifika | https://vercel.com/docs/security/encryption |
