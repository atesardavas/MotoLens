# Test Raporu (FAZ-10)

**Tarih:** 28.12.2026 · **Ortam:** Node.js 26.15.1, yerel Supabase (Docker), üretim derlemesi, Chromium 159 · **Commit:** `ca3c628`

Bütün testler yereldedir. Yayındaki site denenmedi (FAZ-11). Gerçek kullanıcı verisi ve gerçek AI çağrısı kullanılmadı; AI yerine sahte sağlayıcı çalıştı.

## 1. Sonuçlar

| Komut | Sonuç |
|---|---|
| `npm run lint` | Geçti, 0 uyarı |
| `npm run format:check` | Geçti |
| `npm run typecheck` | Geçti |
| `npm test` (birim) | 240/240 |
| `npm run test:db` (gerçek yerel veritabanı) | 153/153 |
| `npm run build` | Geçti |
| `npm run test:e2e` (tarayıcı; 360 ve 1280 px) | 175 geçti, 3 atlandı, 0 başarısız |
| `npm run test:visual` | 68/68; 85 görüntüden 82'si önceki sürümle birebir aynı (Bölüm 5) |
| `npm audit` | 0 bulgu |

Erişilebilirlik taraması ve ekran görüntüleri `7b0bae2` ile alındı; sonraki değişiklik yalnızca yükleniyor ekranı ve testlerdir.

Atlanan 3 test, yalnızca geniş ekranı ilgilendiren testlerin mobil kopyasıdır.

## 2. Kritik akışlar

`tests/e2e/tam-akis.spec.ts` bütün yolu tek testte ve **yalnızca klavyeyle** geçer: kayıt, e-posta doğrulama, motosiklet ekleme, fotoğraf seçme, analiz, rapor, analiz silme, hesap silme. Ayrıntılı testler:

| Akış | Dosya |
|---|---|
| Kayıt, giriş, çıkış, şifre sıfırlama, profil | `tests/e2e/hesap.spec.ts` |
| Motosiklet | `tests/e2e/motosiklet.spec.ts` |
| Fotoğraf yükleme, hata, iptal, geri tuşu | `tests/e2e/foto.spec.ts` |
| Analiz, bekleme, zaman aşımı, tekrar deneme | `tests/e2e/analiz.spec.ts` |
| Rapor | `tests/e2e/rapor.spec.ts` |
| Geçmiş, analiz ve hesap silme | `tests/e2e/gecmis.spec.ts` |

## 3. Güvenlik kontrol listesi

| Kontrol | Sonuç | Kanıt |
|---|---|---|
| Başka kullanıcının verisi (iki kullanıcı; tablo, dosya, sayfa, API) | Reddediliyor | `access`, `storage`, `motorcycles`, `photos`, `report`, `history`, `deletion` testleri (`tests/db/`) ve e2e |
| Kendi raporunu veya fotoğraf kaydını doğrudan değiştirme | Reddediliyor | `access.test.ts` |
| Sahte tür, bozuk dosya, 4 MB üstü, piksel sınırı, 6'dan fazla fotoğraf | Reddediliyor | `photo-processing.test.ts`, `photos.test.ts` |
| Fotoğraftaki konum (EXIF/GPS) | Siliniyor | `photo-processing.test.ts` |
| İstek sınırları: giriş, e-posta, yükleme, analiz, hesap silme | Çalışıyor | `auth`, `photos`, `analysis`, `deletion`, `rules` testleri |
| AI: bozuk JSON, eksik alan, sınır dışı değer, HTML, zaman aşımı, yeniden deneme | Rapor olmuyor | `analysis-ai.test.ts`, `analysis.test.ts` |
| Silinen analizin yeniden başlaması | Veritabanı da reddediyor (**bu fazda düzeltildi**, K-52) | `analysis.test.ts` |
| Güvenlik başlıkları (sayfa, 404, API 401) | Var; yönlendirme ve simge yanıtında CSP dışında hepsi var | `temel-sayfalar.spec.ts` ve gerçek yanıtlar |
| Kişisel yanıtların saklanması | `no-store` | `rapor.spec.ts`, `report.test.ts`, gerçek yanıtlar |
| Oturum çerezi | `HttpOnly` | `hesap.spec.ts` |
| Sır taraması: dosyalar ve bütün git geçmişi (135 commit) | 0 bulgu | Anahtar kalıplarıyla `git grep` ve `git log -p` |
| Sır taraması: tarayıcı dosyaları (`.next/static`) | 0 bulgu | Anahtar kalıpları ve yerel secret anahtarın kendisi arandı |
| Sunucu logunda kişisel veri | 0 bulgu | Bütün tarayıcı testlerinin sunucu çıktısında e-posta, kayıt kimliği, şifre, token arandı |

Yönlendirme yanıtının gövdesinde sayfa olmadığı için CSP eksikliği risk sayılmadı.

### Supabase güvenlik uyarıları (bulut, yalnızca okundu)

| Uyarı | İnceleme | Öneri |
|---|---|---|
| `public.rls_auto_enable()` dışarıdan çağrılabilir | Supabase'in kendi örnek fonksiyonuyla aynı ad: yeni tabloda RLS'i kendiliğinden açar ([kaynak](https://supabase.com/docs/guides/database/postgres/event-triggers)). Veri döndürmez; tablo oluşturma olayı dışında çağrılırsa hata verir. Buluttaki tanımın aynı olduğu **doğrulanmadı** | Düşük risk. Çağırma izni kaldırılabilir; kullanıcı onayı ister (FAZ-11). **29.12.2026: tanım okundu, izin kaldırıldı** (`docs/SON_KONTROL_RAPORU.md`) |
| Sızdırılmış şifre koruması kapalı | Yalnızca ücretli Pro planda var ([kaynak](https://supabase.com/docs/guides/auth/password-security)) | Kabul edilen risk: şifre en az 8 karakter, 15 dakikada 5 deneme (K-17, K-21) |
| `private.rate_limits` için policy yok (bilgi) | Bilerek: tabloya yalnızca sunucu fonksiyonu erişir (K-09) | İşlem yok |
| İki foreign key'in tam indeksi yok (bilgi, hız) | Aynı sütunların ilki zaten indekslidir; ödev ölçeğinde etkisi yok | İşlem yok |

## 4. Bulunan ve düzeltilen sorunlar

1. **Ana içerik bazen 3 sn'de geliyordu.** Neden: yükleniyor iskeleti ekrana çizilirse React asıl sayfayı yaklaşık 300 ms sonra açıyor. Aşan 6 ölçümün 6'sında bu gecikme vardı, aşmayan 34'ünde yoktu. Artık başlık ve sabit bilgiler iskeletle birlikte geliyor. Ölçümler: `docs/PERFORMANS_VE_UX_HEDEFLERI.md`. Kalıcı test: `yavas-veritabani.spec.ts`; `/profil` bu testte yok, elle ölçüldü (FAZ-11 listesinde).
2. **Silinmeye başlayan analiz çok dar bir anda yeniden başlayabiliyordu.** `start_analysis` artık reddediyor. Test önce başarısız oldu, düzeltmeden sonra geçti. Migration FAZ-11'de, 28.12.2026'da buluta uygulandı.
3. **Kararsız test** (`5 yanlış denemeden sonra…`): uygulama hatası değildi, testte iki açık vardı.
   - Sayfanın kodu yüklenmeden düğmeye basılırsa form sayfayı yeniliyor ve şifre alanı boşalıyor; ikinci istek hiç gitmiyordu. Yavaşlatılmış ağla yeniden üretildi. Test şifreyi artık her turda yazıyor.
   - Sayaç 15 dakikalık dilimlerle çalışır; denemeler iki dilime bölünürse sınır dolmaz. Bu neden koddan çıkarıldı, ayrıca üretilmedi. Test, dilimin bitmesine az kaldıysa yenisini bekliyor (`tests/rate-limit-window.ts`). Sınırın kendisi değişmedi.
   - Düzeltmeden sonra 20 tekrarın 20'si geçti.

4. **Bu fazda oluşan ve yakalanan sınır aşımı:** iskelete eklenen ikonlu etiketler, menünün önceden indirmesi yüzünden her sayfaya 7,4 KB kod ekledi; rapor sayfası 175,2 KB oldu (sınır 170). İskeletteki ikonlar kaldırıldı, değer 167,8 KB'a döndü. Kalıcı test: `tests/e2e/js-butcesi.spec.ts` (11 sayfa). Denetim kalan sayfaları elle ölçtü: en çok 167,8 KB; `/sifre-yenile` ölçülmedi.

## 5. Kullanıcı deneyimi ve tasarım

- **WCAG 2.2 AA otomatik tarama** (axe-core): 17 ekran × 320/360/1280 px × açık/koyu tema = 102 tarama, 0 ihlal. Yatay taşma yok. Araç, ana sayfadaki çizimin tek harfli etiketlerinin kontrastını hesaplayamadı; renk çifti (`hero` / `hero-foreground`) `design-tokens.test.ts` ile denetlenir. Otomatik tarama her sorunu bulmaz.
- **Klavye:** bütün akış geçti (Bölüm 2).
- **Görüntüler:** 85 görüntünün 82'si birebir aynı. Farklı 3'ü tasarım değişikliği değil: fotoğraf ekranının iki görüntüsünde düğme hazır olmadan çekilmiş (birinde aynı anda yüklenen fotoğrafların sırası da farklı), birinde para birimi seçim kutusunda 175 piksel. Eski görüntüler korundu. Yükleniyor iskeleti bu görüntülerde yer almaz.
- **Keyfi renk ve ölçü taraması:** `grep -rnE "\[#|-\[[0-9]+px\]" src/` boş.

## 6. Yapılmayanlar

| İş | Neden |
|---|---|
| Ekran okuyucu ile elle deneme | Ertelendi (K-38). Otomatik tarama ve klavye testi yerine geçmez |
| CI'da otomatik görüntü karşılaştırma | Ertelendi (K-38); karşılaştırma bu fazda yerelde bir kez yapıldı |
| Gerçek telefonda kamera ve galeri | HTTPS'li yayın ister; FAZ-11 |
| Gerçek kullanıcı hız verisi (Core Web Vitals, INP) | Gerçek kullanıcı yok; bütün değerler laboratuvar ölçümüdür |
| Yayındaki sitenin ölçümü | FAZ-11 |
