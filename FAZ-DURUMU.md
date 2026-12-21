# Faz Durumu

Yeni oturuma eski sohbeti taşımak yerine bu kısa özet kullanılır. Her uygulama ve denetim oturumunun sonunda güncellenir.

**Son güncelleme:** 21.12.2026  
**Aktif faz:** FAZ-00 — uygulama bitti, ayrı oturumda denetim bekliyor  
**Dal:** `claude/vigilant-hawking-qazmt8` (oturum ortamı bu dalı zorunlu tuttu; normalde `faz-00` olurdu)

## Durum tablosu

| Faz | Durum | Uygulama | Denetim | Not |
|---:|---|---|---|---|
| 00 | Denetimde | 21.12.2026 | Bekliyor | Yalnızca belgeler; uygulama kodu yok |
| 01–12 | Bekliyor | – | – | FAZ-01, FAZ-00 denetimi `GEÇİŞE HAZIR` demeden başlamaz |

Durumlar: `Bekliyor / Devam ediyor / Denetimde / Tamamlandı`

## FAZ-00'da ne kararlaştırıldı?

- Analiz kayıtları ve Storage kullanıcıya salt okunur; yazma yalnızca sunucuda.
- Fotoğraf tarayıcıda küçültülür, tek tek yüklenir; sunucu sınırı 4 MB.
- AI işi `after()` ile çalışır; takılan kayıt `failed` olur, "Tekrar dene" sunulur.
- Şifre sıfırlama FAZ-04'te, hesap silme FAZ-09'da.
- Yalnızca kendi veya izinli fotoğraflar; gerçek kullanıcıdan önce KVKK uzman görüşü.

Ayrıntı: `docs/KARAR_KAYITLARI.md`

## FAZ-01'den önce yanıt bekleyenler

- **A-01:** Teslim tarihi
- **A-04:** Vercel'e deneme yayını FAZ-01 sonuna alınsın mı?
- **A-05:** Vitest/Playwright kurulumu ve CI FAZ-01'e eklensin mi?

A-04 ve A-05 yanıtlanmazsa FAZ-01 mevcut haliyle uygulanır. Diğer açık kararlar: `docs/ACIK_KARARLAR.md`

## Eksik teslim belgeleri

- README künyesi (kapak bilgileri) — A aşaması
- `PROJE_MAKALESI.md` — B aşaması

## Açık riskler

- ESLint 9'un resmi desteği bitti (A-21).
- Supabase'in hazır e-posta servisi gerçek kullanıcıya ulaşmaz; yayında özel SMTP gerekir (A-17).
- Motosiklet silme yolu FAZ-03'ten önce karara bağlanmalı (A-12).
- Supabase ve Vercel bilgileri resmi sitelerin arama sonuçlarından alındı; sayfalar ilgili fazda açılıp yeniden kontrol edilmeli.
- Supabase'i yerelde çalıştırmak için bilgisayarda Docker gerekir. Bilgisayarında kurulu olup olmadığı bilinmiyor; FAZ-03'ten önce kontrol edilmeli.
