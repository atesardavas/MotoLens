# Faz Durumu

Yeni oturuma eski sohbeti taşımak yerine bu kısa özet kullanılır. Her uygulama ve denetim oturumunun sonunda güncellenir.

**Son güncelleme:** 21.12.2026  
**Aktif faz:** FAZ-01 — uygulama oturumu sürüyor  
**Teslim tarihi:** 5 Ocak 2027  
**Dal:** `claude/charming-maxwell-4bbw8i` (oturum ortamı bu dalı zorunlu tuttu; normalde `faz-01` olurdu)

## Durum tablosu

| Faz | Durum | Uygulama | Denetim | Not |
|---:|---|---|---|---|
| 00 | Tamamlandı | 21.12.2026 (denetim düzeltmesi dahil) | `GEÇİŞE HAZIR` (ikinci denetim, `b342285`) | Yalnızca belgeler. PR 2: https://github.com/atesardavas/MotoLens/pull/2 |
| 01 | Devam ediyor | 21.12.2026 başladı | – | |
| 02–12 | Bekliyor | – | – | Her faz, önceki fazın denetimi `GEÇİŞE HAZIR` demeden başlamaz |

Durumlar: `Bekliyor / Devam ediyor / Denetimde / Tamamlandı`

## FAZ-00'da ne kararlaştırıldı?

- Analiz kayıtları ve Storage kullanıcıya salt okunur; yazma yalnızca sunucuda.
- Fotoğraf tarayıcıda küçültülür, tek tek yüklenir; sunucu sınırı 4 MB.
- AI işi `after()` ile çalışır; takılan kayıt `failed` olur, "Tekrar dene" sunulur.
- Şifre sıfırlama FAZ-04'te, hesap silme FAZ-09'da. Hesap silerken şifre yeniden istenir.
- Vitest/Playwright, CI ve Vercel deneme yayını FAZ-01'de.
- Yalnızca kendi veya izinli fotoğraflar; gerçek kullanıcıdan önce KVKK uzman görüşü.

Ayrıntı: `docs/KARAR_KAYITLARI.md`

## FAZ-01'den önce yanıt bekleyenler

Yok. A-01, A-04 ve A-05 kapandı. Sonraki fazlar için bekleyenler: `docs/ACIK_KARARLAR.md`

## Teslim belgeleri

- README künyesi (kapak bilgileri) — A aşaması: **eksik**, bilinçli olarak ertelendi
- `PROJE_MAKALESI.md` — B aşaması: main'e eklendi (PR 1: https://github.com/atesardavas/motolens/pull/1)

## Açık riskler

- Teslime 15 gün var (21.12.2026'dan 5 Ocak 2027'ye) ve 11 faz (01–11) sırada. FAZ-12'nin teslime girip girmeyeceği açık (A-27).
- ESLint 9'un resmi desteği bitti (A-21).
- Supabase'in hazır e-posta servisi gerçek kullanıcıya ulaşmaz; yayındaki çözüm A-17 kararına bağlı.
- Motosiklet silme yolu FAZ-03'ten önce karara bağlanmalı (A-12).
- Supabase ve Vercel bilgileri resmi sitelerin arama sonuçlarından alındı; sayfalar ilgili fazda açılıp yeniden kontrol edilmeli.
- Supabase'i yerelde çalıştırmak için bilgisayarda Docker gerekir. Bilgisayarında kurulu olup olmadığı bilinmiyor; FAZ-03'ten önce kontrol edilmeli.
