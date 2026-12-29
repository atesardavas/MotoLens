# Tehdit Modeli ve Erişim Tablosu

Tehdit modeli, "neyi koruyoruz, kim nasıl zarar verebilir, nasıl engelliyoruz?" sorularının kısa yanıtıdır. Buradaki önlemler **plandır**; ilgili fazda test edilince kanıtlanmış olur.

## 1. Korunan varlıklar

| Varlık | Neden değerli? |
|---|---|
| Fotoğraflar | Plaka, yüz, adres veya konum içerebilir |
| Analiz raporu | Kullanıcıya özeldir; sahtesi başkasını yanıltabilir |
| Profil ve hesap | E-posta, oturum, kişisel kayıtlar |
| Gizli anahtarlar | Supabase secret anahtarı tüm veriye, AI anahtarı paraya erişir |
| AI bütçesi | Kötüye kullanım doğrudan ücret doğurur |

## 2. Tehditler ve önlemler

| No | Tehdit | Önlem | Kanıtlanacağı faz ve test |
|---|---|---|---|
| T-01 | **Çapraz erişim:** A kullanıcısı B'nin kayıt kimliğini dener | Servis katmanında sahiplik + RLS; kayıt yokmuş gibi yanıt | 03, 05 (`motorcycles.test.ts`, `motosiklet.spec.ts`), 08 (`report.test.ts`, `rapor.spec.ts`), 09 (`history.test.ts`, `deletion.test.ts`, `gecmis.spec.ts`): iki kullanıcılı test |
| T-02 | **Sahte rapor:** Kullanıcı publishable anahtarla kendi raporunu değiştirir | `analyses` ve `analysis_images` salt okunur (K-01) | 03: sahibi bile `update` yapamaz |
| T-03 | **Başkasının analizine fotoğraf bağlama** | Bileşik foreign key + servis kontrolü | 03: uyuşmayan `owner_id` reddedilir |
| T-04 | **Kontrolsüz dosya:** Storage'a doğrudan yazma | Kullanıcıya Storage yazma/silme izni yok (K-01) | 03, 06: doğrudan yükleme reddedilir |
| T-05 | **Kötü niyetli dosya:** sahte uzantı, çok büyük piksel, bozuk görsel | MIME + dosya imzası + piksel sınırı + yeniden kodlama; adet kontrolü eşzamanlı isteklerde de geçerli | 06: sahte MIME, sınır aşımı, piksel bombası (`photo-processing.test.ts`, `photos.test.ts`) |
| T-06 | **Konum sızıntısı:** fotoğraftaki GPS bilgisi | EXIF/GPS silinir | 06: çıktıda metadata yok (`photo-processing.test.ts`) |
| T-07 | **Sır sızıntısı:** anahtar tarayıcıya, loga veya git'e düşer | `server-only`, `NEXT_PUBLIC_` yasağı, `.gitignore`, build taraması | 01, 03, 07, 10: tarama |
| T-08 | **Prompt injection:** fotoğraftaki yazı veya not AI'a talimat verir | Sabit talimat ayrı, kullanıcı içeriği veri; çıktı Zod'dan geçer; düz metin gösterilir | 07: not veri olarak gider, bağlantı ve HTML reddedilir (`analysis-ai.test.ts`); talimat içeren bir fotoğraf gerçek AI ile denendi, uyulmadı (`docs/AI_DENEME_SONUCU.md`). 08: HTML içeren kayıt gösterilmez, metin kaçışlı yazılır (`report.test.tsx`, `rapor.spec.ts`) |
| T-09 | **Maliyet kötüye kullanımı:** çok sayıda analiz veya çift tıklama | Rate limit, günlük sınır, tekil başlatma (atomik durum) | 07: sınır aşımı, eşzamanlı istekler (`analysis.test.ts`) |
| T-10 | **Yanıltıcı rapor:** AI kesin hüküm verir | Şema, sabit sınır metinleri, "değerlendirilemez" bölümü | 07, 08: kalite denemesi |
| T-11 | **Hesap tespiti:** giriş, kayıt veya şifre sıfırlama mesajı e-postanın kayıtlı olduğunu söyler | Her durumda aynı mesaj | 04: iki durumda aynı yanıt (`hesap.spec.ts`, `auth.test.ts`) |
| T-12 | **Açık yönlendirme:** `?next=` ile başka siteye gönderme | Yalnızca uygulama içi göreli yol | 04: dış adres denemesi (`auth-routes.test.ts`, `hesap.spec.ts`) |
| T-13 | **Oturum çalınması** | `HttpOnly`, `Secure`, `SameSite=Lax`; CSP | 04 (`hesap.spec.ts`, `temel-sayfalar.spec.ts`), 10: çerez ve başlık kontrolü |
| T-14 | **Yarım silme:** kayıt gider, fotoğraf kalır | Önce Storage, sonra DB; hatada tekrar deneme | 06 (`photos.test.ts`), 09 (`deletion.test.ts`): listeleme, dosya, kayıt ve hesap silme hatası |
| T-15 | **Önbellekten sızıntı:** özel fotoğraf veya rapor cache'te kalır | `unoptimized`, public cache yok, service worker özel veri tutmaz | 08: sayfa ve tam boy fotoğraf yanıtı `no-store` (`rapor.spec.ts`, `report.test.ts`); 11: service worker yok (`temel-sayfalar.spec.ts`) |
| T-16 | **Yurt dışına aktarım:** fotoğraf AI servisine gider | Yüklemeden önce açık bilgi, izinli fotoğraf, uzman görüşü (K-05) | 06, 07, 11 |
| T-17 | **İlan bağlantısı kötüye kullanımı** (SSRF: sunucuya istenmeyen adres açtırma) | Bağlantı sunucudan hiç açılmaz; yalnızca `http/https` kabul edilir | 05: `javascript:` ve iç adres denemesi (`motorcycle-schema.test.ts`); sunucunun adresi açmadığı (`motorcycles.test.ts`) |
| T-18 | **Yetki yükseltme:** kullanıcı kendini yönetici yapar veya yönetici isteğini kendisi gönderir | Yetki, kullanıcının yazamadığı `app_metadata` alanındadır ve her istekte Supabase'ten yeniden okunur; panelde yetki verme ekranı yoktur; yetkisiz herkes 404 alır (K-66) | 14: kendini yükseltme, alınan yetki, yakalanıp değiştirilen istek (`admin.test.ts`, `yonetim.spec.ts`) |
| T-19 | **Yöneticinin fazla bilgi görmesi** | Sorgularda yalnızca kimlik, tarih ve sayı vardır | 14: sorgu metni ve sayfa içeriği denetlenir (`admin.test.ts`, `yonetim.spec.ts`) |

**Kalan riskler:**
- Yönetici hesabının şifresi ele geçirilirse bütün e-posta adresleri görülür ve hesaplar kapatılabilir. Veri silinemez, içerik görülemez. Şifre güçlü ve bu hesaba özel olmalıdır.
- Yetkisiz kişi 404 görür ve panel verisi almaz, ama yanıtın ayrıntısından (boyut, adres adı) böyle bir sayfanın var olduğu anlaşılabilir; kaynak kod da herkese açıktır. Koruma gizliliğe değil, sunucudaki yetki denetimine dayanır.
- Kapatılan hesabın açık oturumu, belgesinin süresi dolana kadar (en çok 1 saat) çalışır.
- Kapatılan kullanıcı giriş yapamadığı için verisini kendisi silemez. Hesap yeniden açılmalı veya proje sahibi Supabase panelinden silmelidir.
- `analyses` yazımlarında RLS ikinci katman değildir (K-01). Bir serviste sahiplik kontrolü unutulursa açık oluşur. Bu yüzden her yazma işlemine negatif test zorunludur.
- Hesap silinince başka cihazlarda açık kalan oturum belgesi en fazla 1 saat daha geçerli sayılır (`docs/KIMLIK_DOGRULAMA.md`). Veri kalmadığı için o cihaz yalnızca boş ekran görür; yeni kayıt da ekleyemez.
- Hesap silinse de istek sınırı sayaçları kalır. Süreleri en geç 1 günde dolar; süresi dolan satır sonraki sayaç isteğinde silinir. Kimlik, e-posta ve IP yerine yalnızca anahtarlı özetleri yazılıdır.
- Silinmeye başlayan analiz yeniden başlatılamaz; servis ve veritabanı ayrı ayrı denetler (K-52, `analysis.test.ts`). Migration buluta 28.12.2026'da uygulandı.
- Sızdırılmış şifre denetimi kapalıdır; Supabase bunu yalnızca ücretli planda sunar (`docs/TEST_RAPORU.md`). En bilinen şifreler sunucuda reddedilir (K-65); liste küçüktür.
- Silme sürerken bir yükleme kaydını ekleyip hemen ardından son temizlik de başarısız olursa sahipsiz dosya kalabilir. Loga kişisel bilgi olmadan yazılır (`[silme] son temizlik yapılamadı`).
- Kullanıcı kendi analizini silerse maliyet kaydı da silinir. Günlük sınır bu yüzden istek sayacıyla (K-09) tutulur; silme hakkı geri vermez (`analysis.test.ts`).
- Durum sorgusunda istek sınırı yoktur: tek satır okur, ücretli iş başlatmaz ve oturum ile sahiplik ister. Sınır, her soruda ek bir veritabanı yazımı olurdu.
- Tam boy fotoğraf adresinde (`GET /api/analyses/[id]/images/[imageId]`) istek sınırı yoktur: yalnızca okur, ücretli iş başlatmaz, oturum ile sahiplik ister ve bir analizde en fazla 6 fotoğraf vardır. Sınır, her büyütmede ek bir veritabanı yazımı olurdu. Oturumu açık biri kendi fotoğrafını çok kez isteyerek trafik harcayabilir.
- Zaman aşımına uğrayan AI çağrısının ücreti bilinemez; `cost_usd` o çağrıyı içermez.
- Supabase veya e-posta sunucusu 1,2 saniyeden yavaşsa kayıtlı ve kayıtsız adres yanıt süresinden ayırt edilebilir.
- Saldırgan en az 6 farklı ağdan dener ve 15 dakikada 30 denemeye ulaşırsa hesaba giriş o dilimin sonuna kadar kapanır; doğru şifre de bekler. Sınır, çok ağdan şifre denemeyi durdurmak için bilerek tutuldu (K-17).
- Biri, tek ağdan bile, bir adres için 5 e-posta isteği yaparsa adresin sahibi o dilimin sonuna kadar (en çok 15 dakika) sıfırlama, kayıt ve doğrulama e-postası isteyemez. Sınır, posta kutusunun doldurulmasını önlemek için bilerek tutuldu (K-17); giriş etkilenmez.
- E-postadaki bağlantı tek tıkla oturum açar; bağlantıyı önceden açan e-posta güvenlik taraması onu harcayabilir. Yalnızca `HEAD` yoklaması engellendi.
- Sunucu, dosyayı yazdıktan sonra kayıt eklenmeden durursa Storage'da sahipsiz dosya kalır. Silme, dosyaları kayıttan değil klasörden (`sahip/analiz/`) bulduğu için analiz veya hesap silinince o da gider (`deletion.test.ts`).
- İmzalı önizleme bağlantısını ele geçiren biri, bağlantının süresi (en fazla 10 dakika) dolana kadar fotoğrafı görebilir.
- Plaka ve yüz otomatik gizlenmez. Kullanıcı yalnızca uyarılır.

## 3. Erişim tablosu — sayfalar ve işlemler

"Sahibi" = oturumu açık **ve** kaydın sahibi. Herhangi biri sağlanmazsa istek reddedilir. "Yönetici" = `app_metadata.role` değeri `admin` olan hesap; kendi kayıtları için herkes gibi "sahibi" sayılır (K-66).

| Sayfa / işlem | Oturumsuz | Oturumlu, sahibi değil | Sahibi | Yönetici (başkasının kaydında) |
|---|:-:|:-:|:-:|:-:|
| Ana sayfa, tanıtım sayfaları, gizlilik sayfası | ✓ | ✓ | ✓ | ✓ |
| Kayıt, giriş, şifremi unuttum | ✓ | Panele yönlenir | Panele yönlenir | Panele yönlenir |
| E-posta bağlantısı (`/auth/confirm`) | ✓ geçerli tek kullanımlık bağlantıyla | ✓ aynı koşulla | ✓ aynı koşulla | ✓ aynı koşulla |
| Yeni şifre belirleme | ✗ | – | ✓ kendi hesabı, sıfırlama bağlantısından sonra | ✗ |
| Panel, motosiklet listesi, geçmiş | Girişe yönlenir | Yalnızca kendi kayıtları | ✓ | ✗ |
| Motosiklet ayrıntı / düzenle / sil | Girişe yönlenir | ✗ "Bulunamadı" | ✓ | ✗ içerik göremez |
| Yeni analiz oluşturma | Girişe yönlenir | ✗ başkasının motosikletiyle | ✓ | ✗ |
| Fotoğraf yükleme / silme | ✗ 401 | ✗ 404 | ✓ yalnızca `draft` | ✗ |
| Analizi başlatma / tekrar deneme | ✗ 401 | ✗ 404 | ✓ rate limit içinde | ✗ |
| Durum sorgusu | ✗ 401 | ✗ 404 | ✓ | ✗ |
| Rapor ve fotoğraf görüntüleme | Girişe yönlenir | ✗ "Bulunamadı" | ✓ | ✗ içerik göremez |
| Analiz silme | Girişe yönlenir | ✗ "Bulunamadı" | ✓ | ✗ |
| Profil ve hesap silme | Girişe yönlenir | ✗ | ✓ yalnızca kendi hesabı, şifresiyle | ✗ |
| Yönetim paneli: sayılar ve kullanıcı listesi | ✗ 404 | ✗ 404 | ✗ 404 | ✓ |
| Hesap kapatma ve açma | ✗ 404 | ✗ 404 | ✗ 404 | ✓ yönetici hesapları hariç |

Başkasının kaydı için "yetkin yok" yerine "bulunamadı" denir. Böylece kaydın var olduğu bilgisi verilmez.

## 4. Erişim tablosu — veri

Kullanıcının kendi oturumuyla veritabanına **doğrudan** yapabilecekleri. Tüm satırlarda koşul `auth.uid() = owner_id` (`profiles` için `id`). Oturumsuz erişim hiçbirinde yoktur.

| Veri | Okuma | Ekleme | Güncelleme | Silme |
|---|:-:|:-:|:-:|:-:|
| `profiles` | ✓ | Sunucu/DB | ✓ | Hesap silme ile, sunucu |
| `motorcycles` | ✓ | ✓ | ✓ | ✓ analizi yoksa (K-13) |
| `analyses` | ✓ | Sunucu | Sunucu | Sunucu |
| `analysis_images` | ✓ | Sunucu | Sunucu | Sunucu |
| Storage fotoğrafları | ✓ | Sunucu | Sunucu | Sunucu |
