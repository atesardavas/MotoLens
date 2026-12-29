# Motolens — Yol Haritası

Bu dosya fazların sırasını ve bağımlılıklarını gösteren ana dizindir. Uygulama ayrıntıları her fazın kendi dosyasındadır.

## Faz sırası

| Faz | Dosya | Amaç | Bağımlılık |
|---:|---|---|---|
| 00 | `roadmap/FAZ-00-proje-analizi-ve-mimari.md` | Gereksinim, kapsam, mimari ve karar kayıtları | Yok |
| 01 | `roadmap/FAZ-01-proje-kurulumu-ve-temel-altyapi.md` | Next.js projesi, test araçları, CI ve deneme yayını | 00 |
| 02 | `roadmap/FAZ-02-ui-ux-ve-tasarim-sistemi.md` | Responsive tasarım sistemi ve ekran iskeletleri | 01 |
| 03 | `roadmap/FAZ-03-veritabani-ve-guvenlik-temeli.md` | Supabase, şema, RLS ve Storage temeli | 01 |
| 04 | `roadmap/FAZ-04-kimlik-dogrulama-ve-profil.md` | Kayıt, giriş, şifre sıfırlama ve profil | 02, 03 |
| 05 | `roadmap/FAZ-05-motosiklet-kayit-yonetimi.md` | Araç kaydı CRUD akışı | 04 |
| 06 | `roadmap/FAZ-06-fotograf-yukleme-ve-depolama.md` | Güvenli fotoğraf yükleme | 03, 05 |
| 07 | `roadmap/FAZ-07-yapay-zeka-analiz-servisi.md` | AI sağlayıcı adaptörü ve güvenli analiz | 06 |
| 08 | `roadmap/FAZ-08-analiz-raporu-ve-risk-gosterimi.md` | Rapor ekranı ve belirsizlik açıklaması | 07 |
| 09 | `roadmap/FAZ-09-analiz-gecmisi-ve-detay.md` | Geçmiş, detay, analiz ve hesap silme | 08 |
| 10 | `roadmap/FAZ-10-test-performans-ve-guvenlik-denetimi.md` | Test, güvenlik ve performans sertleştirme | 04–09 |
| 11 | `roadmap/FAZ-11-yayinlama-ve-pwa.md` | Üretim dağıtımı ve PWA | 10 |
| 12 | `roadmap/FAZ-12-karsilastirma-topluluk-ve-piyasa.md` | Gelişmiş ürün özellikleri | 11 |
| 13 | `roadmap/FAZ-13-tasarim-ve-hareket.md` | Modern ve hareketli arayüz (kullanıcı isteği, 29.12.2026) | 11 |
| 14 | `roadmap/FAZ-14-yonetici-paneli.md` | Yönetici paneli (hocanın isteği, 29.12.2026) | 12, 13 |
| 15 | `roadmap/FAZ-15-tanitim-ve-zengin-tasarim.md` | Tanıtım içeriği ve zengin tasarım (kullanıcı isteği, 29.12.2026) | 13, 14 |

> FAZ-02 ve FAZ-03, FAZ-01'den sonra farklı modüller olarak ilerleyebilir; öğrenme kolaylığı için önce tasarım iskeleti, sonra veritabanı önerilmiştir. Entegrasyon başlamadan ikisinin de tamamlanması gerekir.

> **Ödev kapsamı (K-38):** FAZ-12'den yalnızca karşılaştırma teslime girer (K-63); FAZ-10 ve FAZ-11 daraltıldı. Takvim ve ertelenen işler: `docs/ODEV_PLANI.md`.

## 4 Temel İlke

Tüm fazlarda şu dört ilke öncelikli olarak uygulanır ve her faz dosyasında **“4 Temel İlke Kontrolü”** bölümüyle faza özel hale getirilir:

| İlke | Kural dosyası |
|---|---|
| (i) Güvenlik | `.claude/rules/01-security.md` |
| (ii) Performans ve Hız | `.claude/rules/06-performance.md` |
| (iii) Kullanıcı Deneyimi (UX) | `.claude/rules/03-ux-accessibility.md` |
| (iv) Front-End Tasarım Kalitesi | `.claude/rules/07-frontend-design-quality.md` |

Çatışmada öncelik: **Güvenlik → Performans → UX → Tasarım.** Ayrıntı, ölçülebilir hedefler ve faz × ilke matrisi: `docs/DORT_TEMEL_ILKE.md`.

## Faz geçiş kapısı

Bir faz ancak aşağıdakiler tamamlandığında kapatılır:
- [ ] Faz dosyasındaki tüm zorunlu görevler tamamlandı.
- [ ] Kabul kriterleri tek tek kontrol edildi.
- [ ] İlgili otomatik testler çalıştırıldı; başarısız test varsa açıklaması ve çözümü var.
- [ ] `npm run lint`, `npm run typecheck` ve `npm run build` uygun aşamada başarılı.
- [ ] Güvenlik etkisi olan değişiklikler ayrıca gözden geçirildi.
- [ ] Faz dosyasındaki **4 Temel İlke Kontrolü** maddelerinin (Güvenlik, Performans, UX, Front-End Tasarım) her biri kanıtla karşılandı veya gerekçesi yazıldı.
- [ ] Claude denetim promptu ile inceleme yapıldı.
- [ ] Faz dosyasındaki checkbox'lar ve karar kayıtları güncellendi.
- [ ] Claude Code, sonraki faza ait kodu erken üretmedi.

## Token tasarrufu yaklaşımı

- Her faz için yeni bir Claude Code oturumu aç (Final Proje Dosyası D-a şartı). Denetim için de ayrı, temiz bir oturum aç.
- Sohbete tüm projeyi tekrar anlatmak yerine `PROJE_BILGISI.md`, `ROADMAP.md`, ilgili faz ve gerekli değişen dosya/diff özetini ver.
- Claude Code'a yalnızca aktif faz dosyasını uygulat; `CLAUDE.md` ve `.claude/rules/` içindeki kurallar otomatik yüklenir. Her sohbette bütün faz dosyalarını yeniden yükleme.
- Uzun konuşma geçmişini yeni sohbete taşımak yerine `FAZ-DURUMU.md` dosyasındaki kısa durum özetini kullan ve oturum sonunda güncelle.
- Büyük dosyaları sohbet içine gereksiz yere kopyalama; dosya yolunu belirt ve yalnızca ilgili parçayı paylaş.
- Bir fazda mimari karar değişirse bunu dokümana işle; aynı kararı her sohbette yeniden tartışma.

## İlerleme kaydı

Güncel durum `FAZ-DURUMU.md` dosyasında tutulur: `Bekliyor / Devam ediyor / Denetimde / Tamamlandı`.

Okul şartlarının (D, E, F) hangi fazda karşılanacağı: `docs/OKUL_SARTLARI.md`. Bekleyen kararlar: `docs/ACIK_KARARLAR.md`.
