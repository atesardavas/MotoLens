# Açık Kararlar

Buradaki hiçbir madde karar değildir. "Öneri" sütunu Claude'un görüşüdür; kullanıcı onaylamadan uygulanmaz. Karar verilince madde `docs/KARAR_KAYITLARI.md` dosyasına taşınır ve burada "Kapandı → K-XX" yazılır.

**Son güncelleme:** 21.12.2026 (FAZ-02)

## Kullanıcının veya hocanın yanıtlaması gerekenler

| No | Soru | Kim yanıtlar? | En geç | Neden önemli? |
|---|---|---|---|---|
| A-01 | Teslim tarihi nedir? | Kullanıcı | – | **Kapandı → 5 Ocak 2027** (kullanıcı "5 Ocak" dedi) |
| A-02 | Aylık AI bütçesi en fazla kaç TL/USD? | Kullanıcı | FAZ-07 öncesi | Günlük maliyet sınırı bu sayı olmadan belirlenemez |
| A-03 | Okulun "alan adı yönlendirilmiş" şartı için ücretsiz `*.vercel.app` adresi yeterli mi? | Hoca | FAZ-11 öncesi, tercihen hemen | Yetmezse alan adı satın almak gerekir. A-17 (e-posta) kararını da etkiler |

## Faz planı

| No | Konu | Öneri | En geç | Karar verilmezse |
|---|---|---|---|---|
| A-04 | Vercel'e deneme yayını FAZ-01 sonuna alınsın mı? | – | – | **Kapandı → K-07** (evet) |
| A-05 | Vitest/Playwright kurulumu ve CI FAZ-01'e eklensin mi? | – | – | **Kapandı → K-07** (evet) |
| A-06 | `.claude/rules/04-backend-data.md` `paths` alanı `src/app` içindeki server action dosyalarını kapsamıyor. Genişletilsin mi? | Evet; kural bu dosyalarda da yüklensin | FAZ-04 öncesi | Server action yazarken bu kural otomatik yüklenmez |
| A-07 | FAZ-08'deki "Kontrol listesini kaydet" MVP'de mi? | MVP dışı; listeyi göstermek yeterli. Kaydetmek yeni veri alanı ister | FAZ-08 öncesi | Rapor listeyi gösterir, kaydetme yapılmaz |
| A-27 | FAZ-12 teslime girecek mi? (A-01 kapanınca açıldı; 21.12.2026'dan teslime 15 gün var) | Hayır; FAZ-12 MVP dışıdır | FAZ-11 öncesi | FAZ-12 teslimden sonraya kalır |

## Veri modeli

| No | Konu | Öneri | En geç |
|---|---|---|---|
| A-08 | Rate limit (istek sayısı sınırı) sayacı nerede tutulsun? | Ek servis yerine Postgres tablosu | FAZ-03 öncesi |
| A-09 | Atomik durum geçişine **ek olarak** `analyses` tablosuna idempotency anahtarı (aynı isteğin iki kez işlenmesini önleyen kimlik) eklensin mi? Zorunlu olan atomik geçiştir; açık olan yalnızca ek anahtardır | Önce atomik geçişin yetip yetmediğine bakılsın (`docs/MIMARI_OZET.md` → Bölüm 4) | FAZ-03 öncesi |
| A-10 | AI maliyeti ve token sayısı kaydedilsin mi? | Evet; günlük sınır başka türlü hesaplanamaz | FAZ-03 öncesi |
| A-11 | Küçük önizlemenin yolu ayrı sütunda mı tutulsun, ana dosya adından mı türetilsin? | Ayrı sütun (`preview_path`) | FAZ-03 öncesi |
| A-12 | Motosiklet silinince bağlı analizler ve Storage fotoğrafları ne olsun? | `on delete restrict` + sunucuda sıralı silme | FAZ-03 öncesi |
| A-13 | Yarım bırakılan taslaklar (`draft`) ne zaman silinsin? | Geçmişte "Devam et / Sil" ile göster; otomatik silme sonraya | FAZ-06 öncesi |
| A-26 | Fotoğraf tarayıcıda küçültüldükten sonra hâlâ 4 MB'ı aşarsa ne olsun? | Bir kez daha düşük kaliteyle sıkıştır; yine aşarsa dosyayı göndermeden reddet ve nedenini yaz | En geç FAZ-06 |

> **A-12 neden önemli?** Kullanıcı kendi motosiklet kaydını silebilir. Foreign key `cascade` olursa bağlı analizler sunucu servisi çalışmadan silinir ve fotoğraflar Storage'da sahipsiz kalır. Bu, K-01'in amacını dolaylı yoldan bozar.

## AI

| No | Konu | Öneri | En geç |
|---|---|---|---|
| A-14 | AI şeması: `category` değerleri, `photo_index` başlangıcı (0 mı 1 mi) ve "fotoğraf motosiklet değil" durumu | `photo_index` 0'dan başlasın, ekranda +1 gösterilsin; "motosiklet değil" için ayrı alan. `category` listesi FAZ-07 prototipinde | FAZ-07 öncesi |
| A-15 | "Ekspertiz değildir" metni AI yerine uygulamada sabit mi olsun? | Evet; AI bu metni atlayamaz veya değiştiremez | FAZ-07 öncesi |
| A-16 | İzinli fotoğraflardan AI kalite test seti oluşturulsun mu? | Evet, küçük bir set; fotoğraflar repoya konmaz | FAZ-07 başı |
| A-18 | AI sağlayıcısı, modeli, analiz başına maliyet, fotoğraf başına çözünürlük/token sınırı | FAZ-07 prototipinde ölçülecek | FAZ-07 başı |

## Rate limit ve AI maliyeti için başlangıç değerleri (A-19)

Hepsi **öneridir**. Ölçüme değil, küçük bir MVP için temkinli tahmine dayanır. En geç FAZ-07 öncesinde onaylanır; giriş ve şifre sıfırlama satırı FAZ-04 öncesinde.

| İşlem | Önerilen başlangıç değeri |
|---|---|
| Analiz başlatma ("Tekrar dene" dahil) | Kullanıcı başına günde 5 |
| Aynı anda çalışan analiz | Kullanıcı başına 1 |
| Tüm uygulamada günlük analiz | 20 (A-02 yanıtlanınca yeniden hesaplanır) |
| Fotoğraf yükleme | Kullanıcı başına saatte 30 dosya |
| Giriş ve şifre sıfırlama | 15 dakikada 5 deneme |
| AI çağrısı timeout ve deneme | 60 sn, en fazla 2 deneme |
| Takılı kalan analizin `failed` sayılması | Son durum değişiminden 5 dakika sonra |

Son iki satır birbirine bağlıdır: takılma süresi, route'un `maxDuration` değerinden uzun olmalıdır. Aksi halde hâlâ çalışan analiz başarısız sayılır.

## Altyapı ve yayın

| No | Konu | Öneri | En geç |
|---|---|---|---|
| A-17 | E-posta sağlayıcısı. Supabase'in hazır servisi saatte 2 mesaj gönderiyor ve yalnızca proje ekibinin adreslerine ulaşıyor | Yerelde Supabase CLI test posta kutusu; yayında özel SMTP. Birçok sağlayıcı kendi alan adını ister (doğrulanmalı) | FAZ-04 başı (plan), FAZ-11 (kurulum) |
| A-25 | E-posta doğrulama yöntemi: bağlantı mı, tek kullanımlık kod mu; giriş için doğrulama zorunlu mu? | Bağlantı ve zorunlu doğrulama; akışlar şimdilik buna göre yazıldı | FAZ-04 başı |
| A-20 | Üretim bölgesi (Vercel ve Supabase) | Aynı veya yakın bölge; KVKK görüşüyle birlikte | FAZ-11 öncesi |
| A-21 | ESLint 9'un resmi desteği 06.08.2026'da bitti | Şimdilik 9 (K-06). Yalnızca geliştirme aracıdır, yayına girmez. jsx-a11y ESLint 10'u destekleyince geçilir | FAZ-10'da yeniden bakılır |
| A-22 | TypeScript 7'ye geçiş | Bekle; `eslint-config-next` 16.5.3 `<6.1.0` istiyor | MVP sonrası |
| A-23 | Karanlık tema MVP'de mi? | Hayır; tokenlar hazır tasarlandı. Kullanıcıya FAZ-02'de soruldu, yanıt bekleniyor; karanlık tema eklenmedi | FAZ-02 |
| A-28 | CSP'de `script-src 'unsafe-inline'` kaldırılsın mı? Next.js statik sayfaya satır içi script yazıyor. 21.12.2026'da denendi: izin olmadan, deneysel SRI ayarıyla bile, sayfa etkileşimli hale gelmedi | Her istekte üretilen tek kullanımlık kod (nonce). Sayfaların her istekte sunucuda üretilmesini gerektirir; ilk kullanıcı verisiyle birlikte geçilsin | FAZ-04 öncesi |
| A-29 | JS bütçesi (≤ 170 KB). Boş başlangıç sayfası 158,2 KB ölçüldü; yaklaşık 148 KB'ı Next.js ve React'in kendisi. Kalan pay yaklaşık 12 KB. **FAZ-02 ölçümü:** formsuz sayfalar 151 KB, formlu sayfalar en çok 156 KB; kalan pay en az 14 KB | Sınır şimdilik kalsın; formlu ilk sayfada (FAZ-04) yeniden ölçülsün, aşılırsa gerekçeyle görüşülsün | FAZ-04 |
| A-30 | Formlarda React Hook Form kullanılsın mı? `TEKNOLOJI_KARARLARI.md` bunu seçmişti; FAZ-02'deki `Field` ve `Form` bileşenleri aynı işi (alan hatası, ilk hataya gitme) paketsiz yapıyor | Kısa formlarda (giriş, kayıt, profil) paketsiz devam; Zod sunucuda zorunlu kalır. Motosiklet formunda (FAZ-05) yeniden bakılır | FAZ-04 başı |
| A-31 | En az şifre uzunluğu | 8 karakter; FAZ-02 prototipinde varsayım olarak kullanıldı | FAZ-04 başı |
| A-24 | Fotoğraf ve kişisel veri saklama süresi | Uzman görüşüyle | FAZ-11 öncesi |
