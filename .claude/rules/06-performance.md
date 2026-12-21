# (ii) Performance Rules

> (ii) PERFORMANS VE HIZ — Motolens render stratejisi, JS bütçesi, veri çekme, görsel/font optimizasyonu, AI uzun işlem yönetimi ve ölçüm kuralları. — Her oturumda otomatik yüklenir.

Ayrıntı ve ölçülebilir bütçeler: `docs/DORT_TEMEL_ILKE.md` → Bölüm 3 ve `docs/PERFORMANS_VE_UX_HEDEFLERI.md`. Performans, güvenlik kuralını hiçbir zaman gevşetemez.

## Bütçeler (aşılırsa gerekçe ve aksiyon yaz)
- Mobil LCP ≤ 2,5 sn · CLS ≤ 0,1 · INP ≤ 200 ms (saha verisi yoksa TBT ayrıca raporlanır)
- AI dışı sayfalarda mobil Lighthouse Performance ≥ 85
- Route başına ilk yükleme JS ≤ 170 KB (gzip) — üretim derlemesinde ağdan ölçülür (yöntem: `docs/PERFORMANS_VE_UX_HEDEFLERI.md`)
- Liste sayfası: en fazla 3 DB sorgusu, sayfa başına en fazla 20 kayıt

## Render stratejisi
- Varsayılan **Server Component**. `use client` yalnızca etkileşim gereken en küçük yaprak bileşende.
- Veriyi sunucuda çek; istemcide `useEffect` içinde ilk veri çekme yapma.
- Yavaş bölümler için `loading.tsx` ve `<Suspense>` ile akışlı (streaming) render kullan; sayfanın tamamını bekletme.
- Ağır ve ilk ekranda gerekmeyen bileşenleri (`dialog` içeriği, görsel büyütücü) `next/dynamic` ile böl.

## Veri erişimi
- Bağımsız sorguları `Promise.all` ile paralel çalıştır; şelale (waterfall) sorgu yazma.
- `select('*')` kullanma; yalnızca gereken sütunları seç.
- N+1 sorgu yapma; ilişkili veriyi tek sorguda join/embed ile al.
- Sık filtrelenen/sıralanan sütunlarda (`owner_id`, `created_at`, `status`) indeks olmalı.
- Listelerde sayfalama veya limit zorunlu.

## Görsel ve font
- Görseller `next/image` ile, doğru `sizes` değeri ve sabit en-boy oranıyla (CLS önlemi). LCP görseline `preload` (Next.js 16'da `priority` eskidi), diğerlerine lazy loading.
- Özel kullanıcı fotoğraflarında `unoptimized` + sunucuda üretilen küçük önizleme kullan. `next/image` optimizasyonu özel görseli signed URL süresinden uzun önbellekte tutar.
- Kullanıcı fotoğrafları yüklemeden önce istemci tarafında uzun kenar ≤ 2048 px'e küçültülür (zorunlu; sunucu doğrulaması da zorunlu). Liste ve rapor ekranında küçük önizleme kullan; tam boyut yalnızca büyütmede.
- Fontlar `next/font` ile; yalnızca gerekli ağırlıklar ve `latin-ext` alt kümesi (Türkçe karakterler). En fazla 2 aile.

## Bağımlılık ve paket boyutu
- Yeni paket eklemeden önce boyutunu kontrol et; aynı işi yapan yerleşik API veya mevcut paket varsa onu kullan.
- Tarih, ikon gibi kütüphanelerde yalnızca kullanılan parçayı import et (tree-shaking). Tüm kütüphaneyi import etme.
- Üçüncü taraf takip/analiz script'i ekleme (MVP).
- Gereksiz global state, realtime abonelik ve polling ekleme.

## AI ve uzun işlemler
- AI analizi isteği kullanıcıyı bekletmeden durum kaydı oluşturur: `draft → pending → processing → completed | failed`.
- İstemci durum sorgusunu artan aralıkla yapar (örn. 2 sn → en fazla 10 sn) ve sayfa görünmezken durdurur.
- Sağlayıcı çağrısında timeout ve sınırlı retry (artan bekleme) kullan. Aynı analiz iki kez başlatılmasın: atomik durum geçişi zorunludur (`docs/MIMARI_OZET.md` → Bölüm 4). Ek idempotency anahtarı A-09 kararına bağlıdır.
- AI süresini sayfa yükleme metriğine karıştırma; ayrı ölç.

## Cache
- Yalnızca kullanıcıya özel olmayan, herkese açık veriyi cache'le. Kullanıcı verisi, rapor ve signed URL içeren yanıtlar public cache'e düşmez.
- Mutation sonrası ilgili route'u `revalidatePath` / `revalidateTag` ile yenile; tüm siteyi yeniden oluşturma.

## Ölçüm disiplini
- Ölçmeden “hızlandı” veya “optimize edildi” yazma.
- Ölçüm raporu: tarih, commit, route, cihaz profili, ağ profili, araç sürümü, 3 ölçümün ham sonucu.
