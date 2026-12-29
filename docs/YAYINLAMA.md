# Yayınlama Talimatı

**Canlı adres:** https://motolens-gilt.vercel.app · Kararlar: `docs/KARAR_KAYITLARI.md` K-55 – K-61

## 1. Yayın nasıl çalışır?

- `main` dalına birleşen kod, Vercel'de kendiliğinden canlıya çıkar. Diğer dallar yalnızca proje sahibinin açabildiği deneme (preview) adresine çıkar.
- Veritabanı değişiklikleri (`supabase/migrations/`) kendiliğinden uygulanmaz. Kullanıcı onayından sonra buluttaki Supabase'e ayrıca uygulanır.
- HTTPS sertifikasını Vercel yönetir.

## 2. Ayarlar

### Ortam değişkenleri (Vercel → Settings → Environment Variables)

| Ad | Nereden? | Gizli mi? |
|---|---|---|
| `SUPABASE_URL` | Supabase → Project Settings → Data API / API Keys: proje adresi | Hayır |
| `SUPABASE_PUBLISHABLE_KEY` | Supabase → Project Settings → API Keys: publishable (`sb_publishable_…`) | Hayır |
| `SUPABASE_SECRET_KEY` | Aynı sayfa: secret (`sb_secret_…`) | **Evet** |
| `AI_PROVIDER` | Elle yazılır: `gemini` | Hayır |
| `AI_API_KEY` | Google AI Studio → API keys | **Evet** |

- Yalnızca **Production** işaretlenir. Preview ve Development boş kalır: deneme yayınları canlı veriye dokunmaz. Yerelde `.env.local` ve yerel Supabase kullanılır.
- Gizli olanlar "Sensitive" (kaydedince okunamayan) türde girilir. Hiçbir değer sohbete, belgeye veya ekran görüntüsüne konmaz.
- Kaydedilmiş gizli değeri panelde yeniden kaydetme: tarayıcı kutuyu kendiliğinden doldurmuş olabilir. Şüphe varsa kutuyu boşaltıp anahtarı yeniden yapıştır.
- Değişiklik, yeniden yayınlayınca (Redeploy) geçerli olur.

### Supabase paneli

`docs/KIMLIK_DOGRULAMA.md` Bölüm 3. Redirect URLs listesine yalnızca canlı adres yazılır.

## 3. Yayın öncesi ve sonrası kontrol listesi

Önce:
- [ ] `lint`, `format:check`, `typecheck`, `test`, `test:db`, `build`, `test:e2e` geçti
- [ ] Yeni migration varsa buluta uygulandı ve dosya adı buluttaki sürümle aynı
- [ ] Ortam değişkenleri Production'da

Sonra:
- [ ] `npm run test:canli` geçti (aşağıda)
- [ ] Telefonda kamera ve galeriden fotoğraf eklendi
- [ ] Vercel → Logs ekranında yeni hata yok

### Canlı deneme (smoke testi)

```bash
npm run test:canli
```

Oturumsuz kısmı dener: HTTPS'e yönlendirme, güvenlik başlıkları, manifest, kişisel sayfaların kapalı olması, sayfa hızı (LCP).

Oturumlu akış için kendi terminalinde deneme hesabının bilgileri verilir:

```bash
CANLI_EPOSTA=... CANLI_SIFRE=... npm run test:canli
```

- Ekran genişliği başına (360 ve 1280 px) bir motosiklet ekler, düz renkli uydurma bir görseli analiz ettirir ve eklediği motosikleti siler. Hesaptaki başka kayda dokunmaz.
- Her çalıştırma 2 analiz yapar. Sınır hesap başına günde 5, bütün uygulamada 10'dur (K-33, K-39); aynı hesapla günde en fazla 2 kez çalıştırılır.
- Hata olursa e-posta ve şifre terminale veya `test-results/` klasörüne yazılmaz.
- `CANLI_ADRES` ile başka adres denenir.

## 4. Geri alma (rollback)

**Kod bozuksa:**
1. Vercel → Deployments → önceki yeşil yayın → `…` → **Instant Rollback**. Saniyeler içinde geçerli olur. Ücretsiz planda yalnızca bir önceki yayına dönülebilir ([kaynak](https://vercel.com/docs/deployments/rollback-production-deployment)).
2. Geri aldıktan sonra yeni `main` yayınları kendiliğinden canlıya çıkmaz. Düzeltme hazır olunca o yayında **Promote to Production** seçilir ([kaynak](https://vercel.com/docs/instant-rollback)).
3. **Dikkat:** Eski yayın, kendi oluşturulduğu andaki ortam değişkenleriyle çalışır. Değişkenler girilmeden önceki yayına dönülürse giriş ve analiz kapanır; sonradan iptal edilen anahtar da eski değeriyle gelir. Bu durumda geri almak yerine düzeltme yayınlanır.
4. GitHub'da hatalı birleştirme, PR sayfasındaki **Revert** ile geri alınır. Geçmiş silinmez.

**Veritabanı:** Kod geri alınınca migration geri gelmez. Şimdiye kadarki migration'lar eski kodla uyumludur. Bir migration'ı geri almak için yeni bir migration yazılır; `20261228232925` için bu, `20261227223100_start_analysis.sql` içindeki `start_analysis()` tanımını, başındaki `create function` ifadesini `create or replace function` yaparak yeniden uygulamaktır; aynen uygulanırsa `already exists` hatası verir. Ücretsiz planda indirilebilir yedek yoktur ([kaynak](https://supabase.com/docs/guides/deployment/going-into-prod)); veri silen migration yazılmaz.

**AI sorun çıkarırsa veya ödev bitince:** Vercel'de `AI_API_KEY` silinir ve yeniden yayınlanır. Analiz başlatma kapanır, uygulamanın kalanı çalışır. Anahtar Google AI Studio'dan da iptal edilir.

**Anahtar sızarsa:** Anahtar panelden hemen iptal edilir, yenisi Vercel'e girilir, yeniden yayınlanır.

## 5. Hata izleme ve log

- Ek izleme servisi yoktur (K-38). Hatalar Vercel → Logs ekranından okunur.
- AI servisi hata verirse logda `[analiz] Gemini <durum> <kod>` görünür. `INVALID_ARGUMENT` veya `401`: önce anahtarı yeniden gir (29.12.2026'da neden buydu), sonra isteği incele; `FAILED_PRECONDITION`: konum veya hesap koşulu olabilir. Mesajın kendisi yazılmaz.
- Loga e-posta, şifre, fotoğraf bağlantısı veya kayıt kimliği yazılmaz (FAZ-10 taraması, `docs/TEST_RAPORU.md`).

## 6. Önbellek (cache)

| Ne? | Nasıl? |
|---|---|
| Derlenmiş dosyalar (`/_next/static`) | Uzun süreli; adı içeriğe göre değişir |
| Sayfalar, raporlar, API yanıtları | `no-store`; hiçbir yerde saklanmaz |
| Service worker | Yok. Çevrimdışıyken tarayıcının kendi "bağlantı yok" sayfası görünür (K-38) |

## 7. Bilinen sınırlar

- Özel e-posta servisi (SMTP) yok: Supabase yalnızca proje ekibinin adreslerine e-posta yollar. Yeni kişi yayında kaydını tamamlayamaz; hocaya e-postası doğrulanmış deneme hesabı verilir.
- Şifre sıfırlama e-postası da canlıda çalışmaz: e-posta şablonları girilmedi, hazır servis yalnızca ekip adreslerine yollar.
- Vercel, veri merkezinden gelen otomatik tarayıcıları robot sanıp dosyaları 403 ile engelleyebilir (`x-vercel-mitigated: challenge`, 29.12.2026'da görüldü). O durumda `test:canli` kendi bilgisayarından çalıştırılır.
- Ücretsiz Supabase projesi, 7 günlük düşük kullanımda durdurulabilir. Önce uyarı e-postası gelir; panelden **Resume project** ile açılır, bir yıl içinde açılmalıdır ([kaynak](https://supabase.com/docs/guides/platform/free-project-pausing)). Gösterimden bir gün önce canlı adres denenir.
- Vercel fonksiyonları ve Supabase İrlanda'dadır (`vercel.json` → `dub1`, K-59). Bölge değişirse `/gizlilik` metni de değişir.
- Gerçek kullanıcı kabul edilmez; önce KVKK uzman görüşü gerekir (K-05).

## 8. Telefonda ana ekrana ekleme

- **Android (Chrome):** menü → "Ana ekrana ekle".
- **iPhone (Safari):** Paylaş → "Ana Ekrana Ekle".
