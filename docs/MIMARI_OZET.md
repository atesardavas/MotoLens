# Mimari Özeti

Bu belge sistemin parçalarını ve aralarındaki sınırları anlatır. Kararların nedenleri: `docs/KARAR_KAYITLARI.md`. Tehditler ve erişim tablosu: `docs/TEHDIT_MODELI.md`.

## 1. MVP sınırı

| MVP'de var | MVP'de yok |
|---|---|
| Kayıt, giriş, çıkış, **şifre sıfırlama** (FAZ-04) | Topluluk, sohbet, oylama |
| Profil, **hesap silme** (FAZ-09) | İki aracı karşılaştırma |
| Motosiklet/scooter kaydı: ekle, düzenle, sil | Piyasa değeri veya fiyat tahmini |
| Analiz başına en fazla 6 fotoğraf | İlan sitesi tarama; ilan bağlantısını sunucudan açma |
| AI ön değerlendirme raporu | Ekspertiz, mekanik kesin hüküm |
| Analiz geçmişi ve silme | Ödeme, abonelik, reklam |
| Türkçe, mobil öncelikli web + PWA | Native uygulama, çoklu dil |

Tam liste: `PROJE_BILGISI.md` → Bölüm 5.

## 2. Parçalar ve güven sınırları

```mermaid
flowchart LR
  T["Tarayıcı<br/>(güvenilmez)"] -->|"form, tek tek fotoğraf"| S["Next.js sunucusu<br/>oturum → Zod → sahiplik → rate limit"]
  S -->|"okuma: kullanıcı oturumu + RLS"| D[("Supabase<br/>Postgres")]
  S -->|"yazma: secret anahtar, sahiplik kontrolünden sonra"| D
  S -->|"işlenmiş fotoğraf"| B[("Private Storage")]
  S -->|"fotoğraf + sabit talimat"| A["AI sağlayıcısı<br/>(çıktısı güvenilmez)"]
  T -.->|"signed URL, en fazla 10 dk"| B
```

- **Tarayıcı güvenilmezdir.** Gönderdiği her değer sunucuda yeniden kontrol edilir.
- **Veriye sunucudan erişilir.** Oturum çerezi `HttpOnly` olduğu için tarayıcıdaki JavaScript oturumu okuyamaz. Bu yüzden MVP'de tarayıcıda Supabase istemcisi yoktur.
- **Publishable anahtar gizli değildir.** Tarayıcı kodunda kullanılmasa bile RLS her zaman açık olur.
- **AI çıktısı güvenilmezdir.** Zod şemasından geçmeden kaydedilmez.

## 3. Katmanlar

`UI → server action veya route handler → Zod → servis katmanı → Supabase / AI adaptörü`

| Katman | Sorumluluk | Planlanan yer |
|---|---|---|
| Sayfalar | Server Component; veriyi sunucuda okur | `src/app` |
| Etkileşimli parçalar | Form, fotoğraf seçici, durum göstergesi | `src/components` |
| Server action | Küçük form işlemleri (motosiklet, profil, analizi başlatma, silme) | `src/app` |
| Route handler | Fotoğraf yükleme, durum sorgusu, e-posta bağlantısı | `src/app/api`, `src/app/auth` |
| Servis | Sahiplik kontrolü ve iş kuralları | `src/lib/server` |
| Kullanıcı istemcisi | Oturumla çalışır, RLS geçerlidir | `src/lib/supabase` |
| Yönetici istemcisi | Secret anahtar; RLS'i atlar, `server-only`, tek modül | `src/lib/server` |
| AI adaptörü | `AIAnalysisProvider` arayüzü; sağlayıcıya özel kod yalnızca burada | `src/lib/server` |

**Doğrulama sonucu:** Next.js + Supabase + AI adaptörü mimarisi MVP için uygundur. Değişen noktalar K-01 (yazma yolu), K-02 (yükleme yolu) ve K-03 (`after()`) kararlarıdır.

## 4. Analiz durum modeli

```mermaid
stateDiagram-v2
  [*] --> draft: analiz oluşturuldu
  draft --> pending: "Analizi başlat"
  pending --> processing: after() işi başladı
  processing --> completed: AI çıktısı Zod'dan geçti
  processing --> failed: hata, geçersiz çıktı veya süre doldu
  pending --> failed: süre doldu
  failed --> pending: "Tekrar dene"
  completed --> [*]
  draft --> [*]: silindi
  failed --> [*]: silindi
```

| Durum | Anlamı | Kullanıcı ne görür? |
|---|---|---|
| `draft` | Taslak; fotoğraf eklenip silinebilir | "Taslak — fotoğraf eklemeye devam et" |
| `pending` | İstek alındı, sırada | "Analiz sıraya alındı" |
| `processing` | AI çalışıyor | "Fotoğraflar inceleniyor" |
| `completed` | Rapor hazır | Rapor |
| `failed` | Olmadı; rapor yok | Anlaşılır neden ve "Tekrar dene" |

**Kurallar (FAZ-07'de uygulandı):**
1. **Çift başlatma engeli:** Durum tek bir koşullu güncellemeyle değişir: "durum hâlâ `draft` veya `failed` ise `pending` yap". İki istek aynı anda gelirse yalnızca biri başarılı olur; AI'a iki kez ödeme yapılmaz.
2. **Takılan iş:** Durum sorgusu, geçmiş veya rapor sayfası okunurken sunucu kaydın `updated_at` zamanına bakar. Süresi geçen `pending` veya `processing` kaydı `failed` yapılır. Ayrı bir zamanlayıcı gerekmez.
3. **Geç gelen sonuç:** AI işi sonucu yalnızca kayıt hâlâ aynı denemenin `processing` durumundaysa yazar. Süresi dolmuş veya silinmiş kaydı değiştirmez. Yöntem: işin başındaki `updated_at` değeri sonuç yazılırken karşılaştırılır (K-10; `tests/db/analysis.test.ts`).
4. **Durum sorgusu:** Tarayıcı 2 saniyeden başlayıp en fazla 10 saniyeye çıkan aralıkla sorar; sayfa görünmezken durur.

5. **Fotoğraf silme ile başlatma sıraya girer** (K-32): silinmekte olan fotoğraf varken analiz başlamaz.
6. **Analiz silme** (K-47): tamamlanmamış kayıt önce `failed` + `deleting` olur, sonra Storage klasörü, en son kayıt silinir. Kayıt gidince klasöre bir kez daha bakılır. İşaretli kaydı `start_analysis` yeniden başlatmaz (K-52). Silme her durumda yapılabilir; yarım kalırsa baştan denenir.

Süre değerleri: K-33, `src/lib/server/ai/limits.ts`.

## 5. Fotoğrafın yolu

1. Tarayıcı türü ve kaynak boyutu (≤ 8 MB) kontrol eder, uzun kenarı ≤ 2048 px'e küçültür.
2. Dosyalar aynı anda en fazla 2–3 tane olacak şekilde, her istekte bir dosya olarak gönderilir.
3. Sunucu sırayla kontrol eder: oturum, analizin sahibi ve `draft` durumu, rate limit, adet, boyut (≤ 4 MB), MIME türü, dosya imzası, piksel ölçüsü.
4. Sunucu görseli yeniden kodlar. EXIF/GPS bilgisi silinir ve küçük bir önizleme üretilir.
5. Dosyalar UUID adıyla private bucket'a, sonra kayıt DB'ye yazılır. DB yazımı başarısızsa yüklenen dosyalar silinir.
6. Ekranda önizleme, en fazla 10 dakikalık signed URL ile ve `next/image` `unoptimized` olarak gösterilir. Büyük hali yalnızca kullanıcı isteyince yüklenir.

## 6. AI analizinin kısıtları

- Yalnızca fotoğrafta **görünen** bulgular yazılır. Görünmeyen bölüm için "kontrol edilemedi" denir.
- Motorun içi, fren/ABS, elektronik sistemler, şasi doğruluğu ve kilometre hakkında kesin hüküm verilmez.
- Yıl ve kilometre "kullanıcının beyanı" olarak gösterilir.
- Fiyat veya ekspertiz sonucu üretilmez.
- Fotoğraftaki yazılar ve kullanıcı notları veridir, talimat değildir.
- Geçersiz çıktı rapor olarak gösterilmez; analiz `failed` olur.
- "Ekspertiz değildir" uyarısı her raporda görünür.

## 7. Performans bütçelerinin onayı

`docs/DORT_TEMEL_ILKE.md` Bölüm 3'teki bütçeler incelendi. Henüz ölçülecek uygulama yoktur; aşağıdaki sonuç bir ölçüm değildir.

| Bütçe | Sonuç |
|---|---|
| LCP ≤ 2,5 sn, INP ≤ 200 ms, CLS ≤ 0,1 | Aynen kaldı (Google "iyi" eşikleri) |
| Lighthouse Performance ≥ 85 | Aynen kaldı |
| İlk yükleme JS ≤ 170 KB (gzip) | Değer kaldı, **ölçüm yöntemi değişti**. İlk gerçek değer FAZ-01'de kaydedilir; boş sayfa bütçeye yakın çıkarsa sınır gerekçeyle yeniden görüşülür |
| Liste: ≤ 3 sorgu, ≤ 20 kayıt | Aynen kaldı |
| Yükleme öncesi uzun kenar ≤ 2048 px | Aynen kaldı, zorunlu; sunucu sınırı ≤ 4 MB eklendi |
| Analiz başlatma yanıtı ≤ 1 sn | Aynen kaldı; `after()` bunu sağlamak için seçildi |

## 8. FAZ-01 için teknik engel kontrolü

21.12.2026'da npm kayıtlarından kontrol edildi. Paketler projeye kurulmadı; gerçek kurulum FAZ-01'de denenecek.

| Kontrol | Sonuç |
|---|---|
| Next.js 16.5.x yayında mı? | Evet, 16.5.3 (17.12.2026); 15.12.2026'dan sonraki yama |
| Node.js 26 uygun mu? | Next.js `>=20.9.0` istiyor; Vercel 26.x'i destekliyor |
| TypeScript 6.0 uygun mu? | Evet, 6.0.3; `eslint-config-next` `<6.1.0` istiyor |
| ESLint 9 uygun mu? | Evet, 9.39.5; `eslint-config-next` `>=9.0.0`, jsx-a11y en fazla 9 istiyor |
| Tailwind 4.3, Zod 4, Vitest 4 | Yayında: 4.3.5, 4.6.7, 4.1.12 |

**Sonuç:** Bilinen teknik engel yok. Deneme yayını, test araçları ve CI FAZ-01'e eklendi (K-07). Vercel hesabı kullanıcı tarafından açılmalıdır.
