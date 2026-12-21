# Açık Kararlar

Buradaki hiçbir madde karar değildir. "Öneri" sütunu Claude'un görüşüdür; kullanıcı onaylamadan uygulanmaz. Karar verilince madde `docs/KARAR_KAYITLARI.md` dosyasına taşınır ve burada "Kapandı → K-XX" yazılır.

**Son güncelleme:** 21.12.2026 (FAZ-00)

## Kullanıcının veya hocanın yanıtlaması gerekenler

| No | Soru | Kim yanıtlar? | En geç | Neden önemli? |
|---|---|---|---|---|
| A-01 | Teslim tarihi nedir? | Kullanıcı | FAZ-01 öncesi | Fazların takvimi ve FAZ-12'nin teslime girip girmeyeceği buna bağlı |
| A-02 | Aylık AI bütçesi en fazla kaç TL/USD? | Kullanıcı | FAZ-07 öncesi | Günlük maliyet sınırı bu sayı olmadan belirlenemez |
| A-03 | Okulun "alan adı yönlendirilmiş" şartı için ücretsiz `*.vercel.app` adresi yeterli mi? | Hoca | FAZ-11 öncesi, tercihen hemen | Yetmezse alan adı satın almak gerekir. A-17 (e-posta) kararını da etkiler |

## Faz planı

| No | Konu | Öneri | En geç | Karar verilmezse |
|---|---|---|---|---|
| A-04 | Vercel'e deneme yayını FAZ-01 sonuna alınsın mı? | Evet; yayın sorunları erken görülür | FAZ-01 öncesi | Yayın FAZ-11'de kalır |
| A-05 | Vitest/Playwright kurulumu ve CI (GitHub'da otomatik kontrol) FAZ-01'e eklensin mi? | Evet. FAZ-02 Playwright ekran görüntüsü, FAZ-03 erişim testi istiyor; kurulum hiçbir fazda yazmıyor | FAZ-01 öncesi | Araçlar ilk ihtiyaç duyulan fazda kurulur |
| A-06 | `.claude/rules/04-backend-data.md` `paths` alanı `src/app` içindeki server action dosyalarını kapsamıyor. Genişletilsin mi? | Evet; kural bu dosyalarda da yüklensin | FAZ-04 öncesi | Server action yazarken bu kural otomatik yüklenmez |
| A-07 | FAZ-08'deki "Kontrol listesini kaydet" MVP'de mi? | MVP dışı; listeyi göstermek yeterli. Kaydetmek yeni veri alanı ister | FAZ-08 öncesi | Rapor listeyi gösterir, kaydetme yapılmaz |

## Veri modeli

| No | Konu | Öneri | En geç |
|---|---|---|---|
| A-08 | Rate limit (istek sayısı sınırı) sayacı nerede tutulsun? | Ek servis yerine Postgres tablosu | FAZ-03 öncesi |
| A-09 | `analyses` tablosuna idempotency anahtarı (aynı isteğin iki kez işlenmesini önleyen kimlik) eklensin mi? | Önce atomik durum geçişi yeterli mi bakılsın (`docs/MIMARI_OZET.md` → Bölüm 4) | FAZ-03 öncesi |
| A-10 | AI maliyeti ve token sayısı kaydedilsin mi? | Evet; günlük sınır başka türlü hesaplanamaz | FAZ-03 öncesi |
| A-11 | Küçük önizlemenin yolu ayrı sütunda mı tutulsun, ana dosya adından mı türetilsin? | Ayrı sütun (`preview_path`) | FAZ-03 öncesi |
| A-12 | Motosiklet silinince bağlı analizler ve Storage fotoğrafları ne olsun? | `on delete restrict` + sunucuda sıralı silme | FAZ-03 öncesi |
| A-13 | Yarım bırakılan taslaklar (`draft`) ne zaman silinsin? | Geçmişte "Devam et / Sil" ile göster; otomatik silme sonraya | FAZ-06 öncesi |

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
| A-20 | Üretim bölgesi (Vercel ve Supabase) | Aynı veya yakın bölge; KVKK görüşüyle birlikte | FAZ-11 öncesi |
| A-21 | ESLint 9'un resmi desteği 06.08.2026'da bitti | Şimdilik 9 (K-06). Yalnızca geliştirme aracıdır, yayına girmez. jsx-a11y ESLint 10'u destekleyince geçilir | FAZ-10'da yeniden bakılır |
| A-22 | TypeScript 7'ye geçiş | Bekle; `eslint-config-next` 16.5.3 `<6.1.0` istiyor | MVP sonrası |
| A-23 | Karanlık tema MVP'de mi? | Hayır; tokenlar hazır tasarlanır | FAZ-02 |
| A-24 | Fotoğraf ve kişisel veri saklama süresi | Uzman görüşüyle | FAZ-11 öncesi |
