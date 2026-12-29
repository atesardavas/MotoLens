# FAZ-13 — Tasarım ve Hareket

**Durum:** Devam ediyor (başlangıç: 29.12.2026; tasarım yönü için kullanıcı kararı bekleniyor)  
**Ön koşul:** FAZ-11  
**Hedef tarih:** 2 Ocak 2027 (teslim 5 Ocak 2027)  
**Kapsam:** Yalnızca bu faz. FAZ-12 teslimde yoktur (K-38) ve başlatılmaz.

## Amaç
Uygulamayı kullanıcının istediği gibi daha modern, hareketli ve özenli göstermek; güvenliği, hızı, erişilebilirliği ve raporun dürüst dilini korumak.

**Dayanak (kullanıcı, 29.12.2026):**
- "telefonda karanlık mod ve ui kısımları biraz eksik gibi"
- "site çok kasıntı ve direkt geçiyor diğer siteler gibi hareketli daha modern tasarımlı ve uğraşılmış durmasını istiyorum"

## Çelişki ve çözüm
Mevcut kural hareketi kısar: `.claude/rules/07-frontend-design-quality.md` ("yalnızca anlam taşıyan geçişler", 150–250 ms) ve `docs/DORT_TEMEL_ILKE.md` Bölüm 5, madde 8. Yön seçilince bu iki yer en az değişiklikle güncellenir ve K-62 olarak kaydedilir. `prefers-reduced-motion` desteği kalkmaz.

## Yapılacaklar
- [x] 2–3 tasarım yönünü telefon boyutunda, açık ve karanlık temada, hareketli önizlemeyle hazırla.
- [ ] Kullanıcı yönü seçsin. **Seçimden önce uygulamanın kodu değiştirilmez.**
- [ ] K-62'yi yaz; hareket kuralını iki belgede güncelle.
- [ ] Tokenları (renk, yazı, köşe, süre) iki temada da güncelle; kontrast testini geçir.
- [ ] Ortak parçalar: üst ve alt menü, buton, kart, rozet, uyarı, sayfa girişi.
- [ ] Ana sayfa: yeni düzen, motosiklet çizimi ve açılış hareketi.
- [ ] Panel ve geçmiş: öne çıkan ile sıradan kayıt ayrılsın, eylemler belirgin olsun.
- [ ] Rapor: genel sonuç, bulgular ve fotoğraflar.
- [ ] Fotoğraf ekranı: seçim alanı ilk ekranda görünsün; gizlilik metnindeki bilgiler (Google'a gönderim, izinli fotoğraf) kalsın.
- [ ] Giriş ve hesap ekranları: fazla boşluk giderilsin.
- [ ] Motosiklet, profil, bekleme, boş, hata ve yükleniyor ekranları aynı sisteme geçsin.
- [ ] Hareketi azalt tercihinde bütün içerik hareketsiz ve eksiksiz görünsün; testini ekle.
- [ ] `docs/UI_UX_NOTES.md` ve ekran görüntülerini yenile.

## Üretilecek çıktılar
- Seçilen yöne göre güncel arayüz ve tokenlar
- K-62 karar kaydı ve güncel hareket kuralı
- 360 / 768 / 1280 px ekran görüntüleri, iki temada

## Kabul kriterleri
- [ ] Tasarım yönünü kullanıcı seçti ve seçim karar kaydında yazıyor.
- [ ] Bütün ekranlar aynı tasarım sistemini kullanıyor; eski ve yeni görünüm karışık değil.
- [ ] Sayfa geçişinde ve ana sayfa açılışında hareket var; hareketi azalt tercihinde yok.
- [ ] Rapordaki uyarı, "yetersiz kanıt" ve risk metinleri zayıflatılmadı.
- [ ] Bütün testler geçiyor (Vitest, veritabanı, Playwright, lint, typecheck, build).

## 4 Temel İlke Kontrolü (bu faza özel)
Genel kurallar: `docs/DORT_TEMEL_ILKE.md` ve `.claude/rules/`. Çatışmada öncelik: Güvenlik → Performans → UX → Tasarım.

### (i) Güvenlik
- [ ] CSP gevşetilmedi: dış script, dış font ve satır içi script yok (K-19).
- [ ] Yetki, veri erişimi, veritabanı ve yayın ayarı değişmedi.
- [ ] Gizlilik bilgileri ekranda duruyor.

### (ii) Performans ve Hız
- [ ] Yeni animasyon paketi yok; hareket önce CSS ile yapıldı.
- [ ] Her sayfada JS ≤ 170 KB (`tests/e2e/js-butcesi.spec.ts`).
- [ ] LCP ≤ 2,5 sn, CLS ≤ 0,1. Ana başlık animasyon beklemiyor ve görünmez başlamıyor.
- [ ] Yükleniyor ekranında ikon veya istemci bileşeni yok (K-53).

### (iii) Kullanıcı Deneyimi (UX)
- [ ] `prefers-reduced-motion` ve klavye kullanımı testli; dokunma hedefi ≥ 44 px; 360 px'te taşma yok.
- [ ] axe-core taraması iki temada 0 ihlal.
- [ ] Hareket, kullanıcının işini bekletmiyor.

### (iv) Front-End Tasarım Kalitesi
- [ ] **Ana odak.** Renk, yazı, köşe ve süre tokenlardan geliyor; iki temada kontrast testi geçiyor.
- [ ] Keyfi değer taraması yapıldı.
- [ ] Çizim ve düzen özgün; stok fotoğraf veya başka sitenin tasarımı yok.

## Kapsam dışı
- Yeni işlev, veritabanı veya yayın ayarı değişikliği.
- Uygulama içinde tema düğmesi (K-08); yalnızca kullanıcı isterse eklenir.

## Açık riskler
- JS payı en dar sayfada yaklaşık 2 KB'dir (son ölçüm 167,8 KB).
- Kaydırmaya bağlı CSS hareketi her tarayıcıda yoktur; olmayanda içerik hareketsiz görünür.

## Faz sonu notu
Faz kapanınca doldurulur.
