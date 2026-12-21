# FAZ-01 — Proje kurulumu ve temel altyapı

**Durum:** Bekliyor  
**Ön koşul:** FAZ-00  
**Kapsam:** Yalnızca bu faz. Sonraki faza ait geliştirmeyi başlatma.

## Amaç
Bu fazın amacı: proje kurulumu ve temel altyapı adımını kontrollü ve test edilebilir şekilde tamamlamak.

## Yapılacaklar
- [ ] `TEKNOLOJI_KARARLARI.md` → Sürüm kararları tablosundaki sürümleri kur; Node.js LTS sürümünün Next.js ve Vercel tarafından desteklendiğini doğrula.
- [ ] Next.js App Router + TypeScript strict projesini `src/` dizinini kullanarak oluştur (`src/app`, `src/components`, `src/lib`).
- [ ] Tailwind CSS ve shadcn/ui kurulumunu tamamla.
- [ ] ESLint, formatlama ve `typecheck`, `lint`, `build` scriptlerini hazırla.
- [ ] `.env.example` oluştur; gerçek sırları ekleme.
- [ ] Temel layout, hata sayfası ve not-found sayfasını ekle.
- [ ] Vitest ve Playwright'ı kur; her biri için çalışan en az bir gerçek test ve `package.json` script'i ekle (K-07).
- [ ] CI kur: GitHub Actions her push ve Pull Request'te `lint`, `typecheck`, test ve `build` çalıştırsın (K-07).
- [ ] Fazın sonunda Vercel'e deneme yayını yap (K-07). Vercel hesabını ve GitHub bağlantısını kullanıcı açar.

## Üretilecek çıktılar
- Çalışan başlangıç Next.js projesi
- `package.json` scriptleri ve yapılandırmalar
- `.env.example` ve `.gitignore`
- Kurulum/çalıştırma adımları `README` içine
- Test yapılandırmaları ve CI iş akışı (`.github/workflows/`)
- Deneme yayını adresi

## Kabul kriterleri
- [ ] Temiz kurulumdan sonra geliştirme sunucusu açılır.
- [ ] `npm run lint`, `npm run typecheck` ve `npm run build` başarılıdır.
- [ ] Git deposuna `.env.local`, anahtar veya kişisel veri eklenmez.
- [ ] Vitest ve Playwright testleri yerelde ve CI'da başarılıdır.
- [ ] Deneme yayını `https://` ile açılır.
- [ ] Boş başlangıç sayfası mobil ve masaüstünde açılır.
- [ ] Uygulama kaynakları `src/` altında tutulur; `.claude/rules/` içindeki `paths` eşleşmeleri doğrulanır.

## 4 Temel İlke Kontrolü (bu faza özel)
Genel kurallar: `docs/DORT_TEMEL_ILKE.md` ve `.claude/rules/`. Çatışmada öncelik: Güvenlik → Performans → UX → Tasarım.

### (i) Güvenlik
- [ ] `.env.local` git'e girmesin; `.env.example` yalnızca değişken adları içersin.
- [ ] `next.config` içinde güvenlik başlıklarını (CSP, HSTS, nosniff, Referrer-Policy, Permissions-Policy, frame-ancestors) kur.
- [ ] `server-only` paketini ekle; sır kullanacak modüller için klasör yapısını (`src/lib/server/`) hazırla.
- [ ] Deneme yayınında ve CI'da gizli anahtar veya gerçek kullanıcı verisi bulunmasın.
- [ ] `npm audit` çalıştır ve sonucu raporla; lock dosyasını commit et.

### (ii) Performans ve Hız
- [ ] Sürümleri `TEKNOLOJI_KARARLARI.md` → Sürüm kararları tablosuna göre kur; `engines` ve `.nvmrc` ekle.
- [ ] Başlangıç sayfasının ilk yükleme JS değerini `docs/PERFORMANS_VE_UX_HEDEFLERI.md` yöntemiyle ölç ve kaydet (referans ölçüm).
- [ ] Gereksiz paket ekleme; eklenen her paketin gerekçesini README'ye yaz.

### (iii) Kullanıcı Deneyimi (UX)
- [ ] Hata (`error.tsx`) ve bulunamadı (`not-found.tsx`) sayfaları sade Türkçe mesaj ve ana sayfaya dönüş bağlantısı içersin.
- [ ] ESLint'i 9.x sürümünde tut; `eslint-plugin-jsx-a11y` kurallarını etkinleştir.

### (iv) Front-End Tasarım Kalitesi
- [ ] `<html lang="tr">` ayarla; `next/font` ile Türkçe karakter destekli fontu (`latin-ext`) yükle.
- [ ] Tailwind v4 `@theme` iskeletini oluştur (token değerleri FAZ-02'de doldurulacak).

**Gizlilik:** Gerçek kullanıcı verisi, parola, API anahtarı veya gizli token'ı kodda, logda veya örnek dosyada tutma.

## Kapsam dışı / faza özel uyarı
Önce mevcut klasörü incele. Klasör doluysa dosyaları ezme. Yalnızca başlangıç altyapısını kur; Supabase iş mantığını ve AI entegrasyonunu bu fazda yapma.

## Claude Code'a verilecek prompt

```text
Yalnızca FAZ-01-proje-kurulumu-ve-temel-altyapi dosyasında tanımlanan FAZ-01 kapsamını uygula.

Önce aktif faz dosyasını ve `ROADMAP.md` içindeki bağımlılıklarını oku. `PROJE_BILGISI.md` ve `TEKNOLOJI_KARARLARI.md` dosyalarına yalnızca bu faz için gereken kararları doğrulamak üzere başvur. `.claude/rules/` kuralları otomatik uygulanır; tüm roadmap dosyalarını veya önceki sohbetleri tekrar bağlama yükleme.

Mevcut dosyaları, git durumunu ve kullanıcı değişikliklerini incele. Ön koşul eksikse durup nedeni açıkla. Sadece aktif fazın görevlerini yap; kapsamı genişletme ve sonraki fazın koduna geçme. Belirsiz kararı varsayım olarak işaretle.

Uygun testleri çalıştır; çalıştırılmayan testi başarılı gösterme. Mevcutsa `lint`, `typecheck`, test ve `build` komutlarını kullan; eksik script uydurma.

Faz dosyasındaki “4 Temel İlke Kontrolü” maddelerini (Güvenlik, Performans, UX, Front-End Tasarım) görevin parçası say.

Sonuçta değişen dosyaları, çalıştırılan komutların gerçek çıktılarını, kabul kriterlerine ait kanıtları, her ilke için “karşılandı / kısmen / uygulanmadı + kanıt” içeren 4 ilke raporunu ve açık riskleri raporla. Kanıtlanmayan checkbox'ı işaretleme ve fazı kendiliğinden kapatma.
```

## Faz sonu notu

- Tamamlanma tarihi: 
- Test sonucu: 
- Claude denetimi: Bekliyor
- 4 ilke raporu (Güvenlik / Performans / UX / Tasarım): 
- İlke çatışması ve seçilen çözüm: 
- Açık riskler:
