# Açık Kararlar

Buradaki hiçbir madde karar değildir. "Öneri" sütunu Claude'un görüşüdür; kullanıcı onaylamadan uygulanmaz. 22.12.2026'dan beri geri alınabilir konularda öneri doğrudan uygulanır ve karar kaydına yazılır (K-22). Karar verilince madde `docs/KARAR_KAYITLARI.md` dosyasına taşınır ve burada "Kapandı → K-XX" yazılır.

**Son güncelleme:** 22.12.2026 (FAZ-04)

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
| A-06 | Backend kuralı server action dosyalarında da yüklensin mi? | – | – | **Kapandı → K-14** (evet) |
| A-07 | FAZ-08'deki "Kontrol listesini kaydet" MVP'de mi? | MVP dışı; listeyi göstermek yeterli. Kaydetmek yeni veri alanı ister | FAZ-08 öncesi | Rapor listeyi gösterir, kaydetme yapılmaz |
| A-27 | FAZ-12 teslime girecek mi? (A-01 kapanınca açıldı; 21.12.2026'dan teslime 15 gün var) | Hayır; FAZ-12 MVP dışıdır | FAZ-11 öncesi | FAZ-12 teslimden sonraya kalır |

## Veri modeli

| No | Konu | Öneri | En geç |
|---|---|---|---|
| A-08 | Rate limit (istek sayısı sınırı) sayacı nerede tutulsun? | **Kapandı → K-09** (Postgres tablosunda) | – |
| A-09 | Atomik durum geçişine ek olarak idempotency anahtarı eklensin mi? | **Kapandı → K-10** (şimdilik hayır; atomik geçiş testte yetti) | – |
| A-10 | AI maliyeti ve token sayısı kaydedilsin mi? | **Kapandı → K-11** (evet) | – |
| A-11 | Küçük önizlemenin yolu ayrı sütunda mı tutulsun? | **Kapandı → K-12** (evet, `preview_path`) | – |
| A-12 | Motosiklet silinince bağlı analizler ve Storage fotoğrafları ne olsun? | **Kapandı → K-13** (`on delete restrict` + sunucuda sıralı silme) | – |
| A-13 | Yarım bırakılan taslaklar (`draft`) ne zaman silinsin? | Geçmişte "Devam et / Sil" ile göster; otomatik silme sonraya | FAZ-06 öncesi |
| A-26 | Fotoğraf tarayıcıda küçültüldükten sonra hâlâ 4 MB'ı aşarsa ne olsun? | Bir kez daha düşük kaliteyle sıkıştır; yine aşarsa dosyayı göndermeden reddet ve nedenini yaz | En geç FAZ-06 |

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
| Giriş ve şifre sıfırlama | **Kapandı → K-17** (15 dakikada 5 deneme) |
| AI çağrısı timeout ve deneme | 60 sn, en fazla 2 deneme |
| Takılı kalan analizin `failed` sayılması | Son durum değişiminden 5 dakika sonra |

Son iki satır birbirine bağlıdır: takılma süresi, route'un `maxDuration` değerinden uzun olmalıdır. Aksi halde hâlâ çalışan analiz başarısız sayılır.

## Altyapı ve yayın

| No | Konu | Öneri | En geç |
|---|---|---|---|
| A-17 | E-posta sağlayıcısı | **Kapandı → K-15** (yerelde test kutusu; yayında özel SMTP, FAZ-11). Sağlayıcı seçimi FAZ-11'de yapılır; alan adı isteyebilir (A-03) | FAZ-11 (kurulum) |
| A-25 | E-posta doğrulama yöntemi | **Kapandı → K-18** (bağlantı; giriş için zorunlu) | – |
| A-20 | Üretim bölgesi (Vercel ve Supabase) | Aynı veya yakın bölge; KVKK görüşüyle birlikte | FAZ-11 öncesi |
| A-21 | ESLint 9'un resmi desteği 06.08.2026'da bitti | Şimdilik 9 (K-06). Yalnızca geliştirme aracıdır, yayına girmez. jsx-a11y ESLint 10'u destekleyince geçilir | FAZ-10'da yeniden bakılır |
| A-22 | TypeScript 7'ye geçiş | Bekle; `eslint-config-next` 16.5.3 `<6.1.0` istiyor | MVP sonrası |
| A-23 | Karanlık tema MVP'de mi? | **Kapandı → K-08** (evet; cihazın ayarını izler) | – |
| A-28 | CSP'de `script-src 'unsafe-inline'` | **Kapandı → K-19** (kaldırıldı; nonce kullanılıyor) | – |
| A-29 | JS bütçesi (≤ 170 KB) | **Kapandı → K-20** (sınır kalıyor; FAZ-04 ölçümü en çok 157,7 KB) | – |
| A-30 | Formlarda React Hook Form | **Kapandı → K-16** (giriş, kayıt ve profilde yok). Motosiklet formunda (FAZ-05) yeniden bakılır | – |
| A-31 | En az şifre uzunluğu | **Kapandı → K-21** (8 karakter) | – |
| A-24 | Fotoğraf ve kişisel veri saklama süresi | Uzman görüşüyle | FAZ-11 öncesi |
