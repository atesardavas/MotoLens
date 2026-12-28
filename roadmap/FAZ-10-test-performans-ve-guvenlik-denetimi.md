# FAZ-10 — Test, performans ve güvenlik denetimi

**Durum:** Bekliyor  
**Ön koşul:** FAZ-04, FAZ-05, FAZ-06, FAZ-07, FAZ-08, FAZ-09  
**Kapsam:** Yalnızca bu faz. Sonraki faza ait geliştirmeyi başlatma.

> **Ödev kapsamı (K-38):** Bu fazın hangi işlerinin ödevden sonraya kaldığı `docs/ODEV_PLANI.md` içindedir. Ertelenen madde fazın kapanmasını engellemez; faz sonu notuna "ertelendi" yazılır.

## Amaç
Bu fazın amacı: test, performans ve güvenlik denetimi adımını kontrollü ve test edilebilir şekilde tamamlamak.

## Yapılacaklar
- [ ] Kritik kullanıcı akışları için Playwright E2E testlerini tamamla.
- [ ] Servis, doğrulama ve AI parser için birim testleri yaz.
- [ ] RLS ve storage için iki kullanıcı arasında erişim testi yap.
- [ ] Dosya upload kötüye kullanım senaryolarını test et.
- [ ] Rate limit, timeout, retry ve hata ekranlarını doğrula.
- [ ] `docs/PERFORMANS_VE_UX_HEDEFLERI.md` içindeki mobil/masaüstü hedeflerine göre Lighthouse ve Web Vitals ölçümü yap; AI yanıt süresini ayrı raporla.
- [ ] `/analizler/yeni` LCP aşımının nedenini bul ve düzelt. Ölçümlerin yaklaşık üçte biri 2,5 sn'yi aşıyor (`faz-06`: 4/13, `main`: 3/8; 2,93–3,07 sn). Aralıklı olduğu için en az 10 ölçüm al ve aşan ölçüm sayısını yaz (`docs/PERFORMANS_VE_UX_HEDEFLERI.md`).
- [ ] Aynı LCP aşımı FAZ-09'da `/panel`, `/analizler` ve `/profil` sayfalarında da görüldü (uygulama: 12 ölçümün 4'ü; denetim: 16 ölçümün 2'si; 3,08–3,39 sn). Denetimin "devtools" yavaşlatmasıyla aldığı ölçümler 1,90–2,33 sn idi. Dört sayfa birlikte incelensin.
- [ ] FAZ-09 denetimi (P2): `start_analysis`, `error_code = 'deleting'` olan kaydı reddetsin. Şu an denetim yalnızca `startAnalysis` servisindedir; silme ile "Tekrar dene" aynı ana denk gelirse işaret kalkabilir. Migration ister; buluta uygulamadan önce kullanıcıya sorulur (K-46).
- [ ] Kararsız testi incele: `tests/e2e/hesap.spec.ts`, "5 yanlış denemeden sonra doğru şifre de bekletilir". FAZ-06 ikinci denetiminde bir kez başarısız oldu, sonraki 8 tekrarda geçti. Olası neden (kanıtlanmadı): giriş sayacının 15 dakikalık penceresi test sürerken yenileniyor.
- [ ] Yeterli gerçek kullanıcı verisi yoksa saha Core Web Vitals sonucu varmış gibi sunma; laboratuvar ölçümünü açıkça etiketle.
- [ ] Bağımlılık ve gizli anahtar taraması yap; loglarda PII bulunmadığını kontrol et.
- [ ] `lint`, `typecheck`, test ve production build komutlarını çalıştır.
- [ ] Supabase güvenlik uyarılarını incele (27.12.2026): `public.rls_auto_enable()` API rollerine açık görünüyor. Bu fonksiyon migration dosyalarımızda yok. Sızdırılmış şifre koruması da kapalı.

## Üretilecek çıktılar
- Test raporu
- Güvenlik kontrol listesi ve bulunan sorunlar
- Performans ölçüm notları

## Kabul kriterleri
- [ ] Kritik E2E akışları başarılıdır.
- [ ] Başka kullanıcı verisine erişim testleri reddedilir.
- [ ] Sırlar repository ve client bundle içinde bulunmaz.
- [ ] Ölçüm sonuçları, kullanılan cihaz/ağ profili ve çözülemeyen riskler belgelenir.
- [ ] Ölçümler `docs/PERFORMANS_VE_UX_HEDEFLERI.md` hedefleriyle karşılaştırılır; hedef tutmazsa gerekçe ve aksiyon yazılır.
- [ ] Build, lint ve typecheck başarılıdır.

## 4 Temel İlke Kontrolü (bu faza özel)
Genel kurallar: `docs/DORT_TEMEL_ILKE.md` ve `.claude/rules/`. Çatışmada öncelik: Güvenlik → Performans → UX → Tasarım.

### (i) Güvenlik
- [ ] **Ana odak.** RLS/Storage çapraz erişim, upload kötüye kullanımı, rate limit ve AI parser negatif testleri.
- [ ] Sır taraması (repo + istemci bundle), `npm audit`, loglarda PII kontrolü.
- [ ] Güvenlik başlıkları yanıt üzerinde doğrulansın.

### (ii) Performans ve Hız
- [ ] **Ana odak.** Lighthouse mobil/masaüstü, 3 ölçüm; LCP, CLS, TBT, JS bütçesi `docs/DORT_TEMEL_ILKE.md` bütçeleriyle karşılaştırılsın.
- [ ] Bütçe aşımında gerekçe ve aksiyon yazılsın; AI süresi ayrı raporlansın.

### (iii) Kullanıcı Deneyimi (UX)
- [ ] **Ana odak.** Klavye-only test, ekran okuyucu ile temel akış denemesi, kontrast kontrolü (WCAG 2.2 AA).
- [ ] Gerçek mobil cihazda kamera/galeri ve 360 px kontrolü.

### (iv) Front-End Tasarım Kalitesi
- [ ] **Ana odak.** Tüm ana ekranlar için Playwright görsel regresyon testi (360/768/1280).
- [ ] Keyfi değer taraması temiz; bileşen tekrarı yok; `docs/UI_UX_NOTES.md` güncel.

**Gizlilik:** Gerçek kullanıcı verisi, parola, API anahtarı veya gizli token'ı kodda, logda veya örnek dosyada tutma.

## Kapsam dışı / faza özel uyarı
Testleri gerçekten çalıştır; sonuç uydurma. Laboratuvar ve saha ölçümünü ayır; Core Web Vitals hedefleri için 75. yüzdelik dilimi kullan. AI iş süresini sayfa yükleme süresine katma. Yalnızca Lighthouse puanını hedefleme; darboğazı ve çözümü raporla. Güvenlik testinde iki ayrı kullanıcı kullan.

## Claude Code'a verilecek prompt

```text
Yalnızca FAZ-10-test-performans-ve-guvenlik-denetimi dosyasında tanımlanan FAZ-10 kapsamını uygula.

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
