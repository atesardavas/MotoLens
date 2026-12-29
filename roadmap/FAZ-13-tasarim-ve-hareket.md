# FAZ-13 — Tasarım ve Hareket

**Durum:** Tamamlandı (29.12.2026)  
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
- [x] Kullanıcı yönü seçsin. **Seçimden önce uygulamanın kodu değiştirilmez.**
- [x] K-62'yi yaz; hareket kuralını iki belgede güncelle.
- [x] Tokenları (renk, yazı, köşe, süre) iki temada da güncelle; kontrast testini geçir.
- [x] Ortak parçalar: üst ve alt menü, buton, kart, rozet, uyarı, sayfa girişi.
- [x] Ana sayfa: yeni düzen, motosiklet çizimi ve açılış hareketi.
- [x] Panel ve geçmiş: öne çıkan ile sıradan kayıt ayrılsın, eylemler belirgin olsun.
- [x] Rapor: genel sonuç, bulgular ve fotoğraflar.
- [x] Fotoğraf ekranı: seçim alanı ilk ekranda görünsün; gizlilik metnindeki bilgiler (Google'a gönderim, izinli fotoğraf) kalsın.
- [x] Giriş ve hesap ekranları: fazla boşluk giderilsin.
- [x] Motosiklet, profil, bekleme, boş, hata ve yükleniyor ekranları aynı sisteme geçsin.
- [x] Hareketi azalt tercihinde bütün içerik hareketsiz ve eksiksiz görünsün; testini ekle.
- [x] `docs/UI_UX_NOTES.md` ve ekran görüntülerini yenile.

## Üretilecek çıktılar
- Seçilen yöne göre güncel arayüz ve tokenlar
- K-62 karar kaydı ve güncel hareket kuralı
- 360 / 768 / 1280 px ekran görüntüleri, iki temada

## Kabul kriterleri
- [x] Tasarım yönünü kullanıcı seçti ve seçim karar kaydında yazıyor.
- [x] Bütün ekranlar aynı tasarım sistemini kullanıyor; eski ve yeni görünüm karışık değil.
- [x] Sayfa geçişinde ve ana sayfa açılışında hareket var; hareketi azalt tercihinde yok.
- [x] Rapordaki uyarı, "yetersiz kanıt" ve risk metinleri zayıflatılmadı.
- [x] Bütün testler geçiyor (Vitest, veritabanı, Playwright, lint, typecheck, build).

## 4 Temel İlke Kontrolü (bu faza özel)
Genel kurallar: `docs/DORT_TEMEL_ILKE.md` ve `.claude/rules/`. Çatışmada öncelik: Güvenlik → Performans → UX → Tasarım.

### (i) Güvenlik
- [x] CSP gevşetilmedi: dış script, dış font ve satır içi script yok (K-19).
- [x] Yetki, veri erişimi, veritabanı ve yayın ayarı değişmedi.
- [x] Gizlilik bilgileri ekranda duruyor.

### (ii) Performans ve Hız
- [x] Yeni animasyon paketi yok; hareket önce CSS ile yapıldı.
- [x] Her sayfada JS ≤ 170 KB (`tests/e2e/js-butcesi.spec.ts`).
- [x] LCP ≤ 2,5 sn, CLS ≤ 0,1. Ana başlık animasyon beklemiyor ve görünmez başlamıyor.
- [x] Yükleniyor ekranında ikon veya istemci bileşeni yok (K-53).

### (iii) Kullanıcı Deneyimi (UX)
- [x] `prefers-reduced-motion` ve klavye kullanımı testli; dokunma hedefi ≥ 44 px; 360 px'te taşma yok.
- [x] axe-core taraması iki temada 0 ihlal.
- [x] Hareket, kullanıcının işini bekletmiyor.

### (iv) Front-End Tasarım Kalitesi
- [x] **Ana odak.** Renk, yazı, köşe ve süre tokenlardan geliyor; iki temada kontrast testi geçiyor.
- [x] Keyfi değer taraması yapıldı.
- [x] Çizim ve düzen özgün; stok fotoğraf veya başka sitenin tasarımı yok.

## Kapsam dışı
- Yeni işlev, veritabanı veya yayın ayarı değişikliği.
- Uygulama içinde tema düğmesi (K-08); yalnızca kullanıcı isterse eklenir.

## Açık riskler
- JS payı en dar sayfada yaklaşık 2 KB'dir (son ölçüm 167,8 KB).
- Kaydırmaya bağlı CSS hareketi her tarayıcıda yoktur; olmayanda içerik hareketsiz görünür.

## Faz sonu notu
- Tamamlanma tarihi: 29.12.2026 · PR 16: https://github.com/atesardavas/MotoLens/pull/16
- Yapılanlar: "Far ışığı" tasarımı bütün ekranlarda; motosikletin gelişi ve benzeri hareketler; hareket kuralı güncellendi (K-62). Yeni paket, migration ve ayar değişikliği yok.
- Test sonucu (29.12.2026, yerel): `lint`, `typecheck`, `format:check` geçti; Vitest 251/251; veritabanı 153/153; Playwright 185 geçti, 3 atlandı; görüntü 71/71. Son koşudan sonra yalnızca ana sayfadaki karartmanın yoğunluğu değişti (%68 → %45).
- axe-core: 13 sayfa, 360 ve 1280 px, iki tema, 52 taramada 0 ihlal (hareket bittikten sonra).
- Hız: JS bütçe testi geçti (sınır 170 KB). Ana sayfa, 412 px, yavaşlatılmış ağ ve işlemci (1,6 Mb/s, 150 ms, 4 kat), 3 ölçüm: LCP 860 · 808 · 840 ms, CLS 0,048 · 0,048 · 0,049. `/giris` bir kez ölçüldü: 764 ms, CLS 0,000. Oturumlu sayfalar yavaş veritabanıyla `yavas-veritabani.spec.ts` içinde sınırın altında. Lighthouse çalıştırılmadı.
- Testlerin bulduğu ve düzeltilen: sayfa girişi metni ekran dışından başlattığı için ana içerik 1.031 ms'de boyanmış sayılıyordu; yarım piksellik satır yüksekliği `/profil`de aynı etkiyi yapıyordu.
- Denenmedi: gerçek telefon ve Safari. Kaydırmaya bağlı hareketi desteklemeyen tarayıcıda içerik hareketsiz durur.
- Keyfi değer taraması (`[#`, `[..px]`): 0 satır.
- 4 ilke raporu:
  - Güvenlik: karşılandı. CSP, yetki ve veri erişimi değişmedi; gizlilik bilgileri duruyor (`foto.spec.ts`, `temel-sayfalar.spec.ts`).
  - Performans: karşılandı. Hareket CSS'tir; JS, LCP ve CLS testleri geçti.
  - UX: karşılandı. "Hareketi azalt" testli (`hareket.spec.ts`), axe 0 ihlal, dokunma hedefleri testli.
  - Tasarım: karşılandı. Değerler tokendan gelir, iki temada kontrast testi geçti.
- Claude denetimi (`80ee4d7`): `GEÇİŞE HAZIR`, P0/P1 yok. Üç P2 giderildi: fotoğraflı bağlantıda focus çizgisi dört kenarda görünüyor; gizlilik satırı ve hareketsiz rapor içeriği testlendi; bekleme ekranındaki motosiklet çizimi K-62'ye istisna yazıldı.
