
# Claude Prompt — Faz Denetimi

> Bu prompt, uygulamayı yapan oturumdan **ayrı, temiz bir Claude Code oturumunda** kullanılır; böylece kod kendi kendini denetlemez.

Bu sohbette yalnızca **FAZ-XX** denetlenecek. Şu dosyaları ve uygulama oturumunun son raporunu ile `git diff` çıktısını incele: `PROJE_BILGISI.md`, `ROADMAP.md`, aktif `roadmap/FAZ-XX-*.md`, ilgili `.claude/rules/` ve bu fazda değişen dosyalar.

Kod yazmaya hemen başlama. Önce yapılan değişiklikleri fazın görevleri ve kabul kriterleriyle karşılaştır.

Kontrol et:
1. Aktif faz dışına taşılmış mı?
2. Her kabul kriteri gerçek dosya/test/komut kanıtıyla karşılanmış mı?
3. Testler gerçekten çalışmış mı? Raporlanmayan veya başarısız test var mı?
4. Faz dosyasındaki **4 Temel İlke Kontrolü** maddeleri (`docs/DORT_TEMEL_ILKE.md` ile birlikte):
   - **(i) Güvenlik:** auth, owner check, RLS, secrets, upload, AI output, güvenlik başlıkları, loglama; en az bir negatif test var mı?
   - **(ii) Performans ve Hız:** bütçeler ölçüldü mü? Gereksiz `use client`, şelale sorgu, `select('*')`, büyük paket veya optimize edilmemiş görsel var mı?
   - **(iii) UX:** 5 durum, hata mesajı formülü, 360 px, klavye, focus, `aria-live`, kontrast kontrol edildi mi?
   - **(iv) Front-End Tasarım:** token dışı renk/boyut, bileşen tekrarı, hiyerarşi hatası var mı? Ekran görüntüleri güncel mi?

Sonuca şu tabloyu ekle:

| İlke | Durum | Kanıt | Eksik |
|---|---|---|---|
| (i) Güvenlik | | | |
| (ii) Performans | | | |
| (iii) UX | | | |
| (iv) Tasarım | | | |

Sonuçta her maddeyi `GEÇTİ / KALDI / KANIT YOK` olarak işaretle. Kritik bulgu varsa önceliği `P0/P1/P2` olarak belirt ve uygulama oturumuna verilecek **tek düzeltme promptunu** yaz. Kriterlerden biri kanıtlanmamışsa sonraki faza geçiş verme.

En sonda yalnızca bir karar ver: `BLOKE` veya `GEÇİŞE HAZIR`. “Geçişe hazır” için bütün zorunlu kabul kriterleri kanıtlanmış olmalı.
