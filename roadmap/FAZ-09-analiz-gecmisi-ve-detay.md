# FAZ-09 — Analiz geçmişi ve detay

**Durum:** Bekliyor  
**Ön koşul:** FAZ-08  
**Kapsam:** Yalnızca bu faz. Sonraki faza ait geliştirmeyi başlatma.

## Amaç
Bu fazın amacı: analiz geçmişi ve detay adımını kontrollü ve test edilebilir şekilde tamamlamak.

## Yapılacaklar
- [ ] Kullanıcının analizlerini tarih sırasıyla listele.
- [ ] Durum, araç bilgisi ve oluşturulma tarihini göster.
- [ ] Rapor detayına erişim ekle.
- [ ] Geçmişteki risk rozeti raporla aynı olsun: zayıf fotoğrafla "düşük risk", "yetersiz kanıt" yazılır (K-41, `readReport`).
- [ ] `/analizler/ornek-*` sayfalarını ve kalan mock raporu kaldır (FAZ-08'den devir).
- [ ] Başarısız analizler için durum ve tekrar deneme akışı sun.
- [ ] Kullanıcının analizini silmesini ve ilişkili fotoğrafların temizlenmesini sağla.
- [ ] Taslakları geçmişte "Devam et / Sil" ile göster (K-27).
- [ ] Silmede dosyaları kayıttan değil Storage klasöründen (`sahip/analiz/`) listele; yarım kalmış yüklemenin dosyası da silinsin.
- [ ] Analizi olan motosikleti silen sunucu servisini ekle: önce Storage dosyaları, sonra analizler, en son motosiklet; bir adım başarısızsa sonraki adıma geçilmez ve tekrar denenebilir (K-13). FAZ-05'te bu silme yalnızca engellenir ve nedeni yazılır.
- [ ] Süresi geçen `pending`/`processing` kaydını geçmişte ve detayda `failed` göster, "Tekrar dene" sun (K-03, `docs/MIMARI_OZET.md` → Bölüm 4).
- [ ] Hesap silmeyi ekle: şifreyi yeniden iste, önce Storage fotoğrafları, sonra hesap ve bağlı DB kayıtları (K-04).
- [ ] Boş geçmiş, yükleniyor ve hata durumlarını ele al.

## Üretilecek çıktılar
- Analiz geçmişi sayfası
- Analiz detay ve silme akışı
- Geçmiş sorgu testleri

## Kabul kriterleri
- [ ] Kullanıcı yalnızca kendi analizlerini listeler ve açar.
- [ ] Silinen analiz yeniden görüntülenemez; ilişkili dosyalar da temizlenir.
- [ ] Hesap silindiğinde kullanıcının DB kayıtları ve Storage dosyaları kalmaz; dosya silinemezse hesap silinmez ve tekrar denenebilir.
- [ ] Büyük geçmişte sorgu sayfalama/limit kullanır.
- [ ] Draft/pending/processing/failed durumları kullanıcıya anlaşılırdır.

## 4 Temel İlke Kontrolü (bu faza özel)
Genel kurallar: `docs/DORT_TEMEL_ILKE.md` ve `.claude/rules/`. Çatışmada öncelik: Güvenlik → Performans → UX → Tasarım.

### (i) Güvenlik
- [ ] **Ana odak.** Kullanıcı yalnızca kendi analizlerini listeler/açar/siler (negatif test).
- [ ] Silme: DB kaydı + Storage nesneleri birlikte; hata durumunda telafi ve tekrar deneme; silinen veri tekrar görünmez.
- [ ] Hesap silme yalnızca oturum sahibinin kendi hesabında çalışır; şifre yeniden istenir (negatif test).

### (ii) Performans ve Hız
- [ ] **Ana odak.** Geçmiş listesi sayfalı (≤ 20), yalnızca gereken sütunlar, `created_at` indeksli.
- [ ] Liste küçük önizleme görselleri kullanır; tam boyut görsel yüklenmez.
- [ ] Processing durumundaki kayıtlar için akıllı aralıklı durum sorgusu; sayfa görünmezken durdurulsun.

### (iii) Kullanıcı Deneyimi (UX)
- [ ] **Ana odak.** Draft/pending/processing/failed durumları anlaşılır metin ve ikonla.
- [ ] Boş geçmiş ekranı “Yeni analiz başlat” eylemi sunsun.
- [ ] Silme onayı neyin (rapor + fotoğraflar) kalıcı silineceğini açıkça yazsın.

### (iv) Front-End Tasarım Kalitesi
- [ ] Durum rozetleri anlamsal renk tokenlarıyla; liste mobilde kart düzeninde.
- [ ] Ekran görüntüleri güncellensin.

**Gizlilik:** Gerçek kullanıcı verisi, parola, API anahtarı veya gizli token'ı kodda, logda veya örnek dosyada tutma.

## Kapsam dışı / faza özel uyarı
Sadece UI'dan silmek yeterli değildir. DB ve Storage temizliği için hata yönetimli sunucu işlemi kur; başarısız temizliği logla ama kişisel veri yazma.

## Claude Code'a verilecek prompt

```text
Yalnızca FAZ-09-analiz-gecmisi-ve-detay dosyasında tanımlanan FAZ-09 kapsamını uygula.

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
