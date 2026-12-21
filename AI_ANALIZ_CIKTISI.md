
# AI Analiz Çıktısı — Önerilen Sözleşme

Bu dosya AI sağlayıcısından beklenen uygulama içi JSON sözleşmesini tanımlar. Gerçek sağlayıcı formatına doğrudan güvenilmez; cevap sunucuda parse edilir ve Zod ile doğrulanır.

## Örnek JSON

```json
{
  "summary": "Fotoğraflarda sağ grenaj bölgesinde çizik olabileceğine dair görsel bulgu var. Görüntüler mekanik durumu değerlendirmek için yeterli değil.",
  "overall_risk": "medium",
  "evidence_quality": "limited",
  "findings": [
    {
      "category": "visible_damage",
      "title": "Sağ grenajda olası çizik",
      "location": "Sağ yan grenaj",
      "description": "Fotoğrafın bu bölümünde yüzey çizgisi/iz görülüyor; bunun çizik mi yoksa ışık yansıması mı olduğu kesin değil.",
      "severity": "low",
      "confidence": "medium",
      "photo_index": 2,
      "recommended_check": "Parçayı gün ışığında yakından inceleyin; boya ve plastik bütünlüğünü kontrol ettirin."
    }
  ],
  "not_assessable": [
    "Motorun iç mekanik durumu",
    "Fren ve ABS performansı",
    "Şasi doğruluğu",
    "Kilometre bilgisinin gerçekliği"
  ],
  "buyer_checklist": [
    "Bağımsız bir motosiklet ustasına fiziksel kontrol yaptırın.",
    "Şasi ve motor numaralarını resmi kayıtlarla karşılaştırın."
  ],
  "disclaimer": "Bu rapor yalnızca yüklenen fotoğraflarda görülebilen bulgulara dayalı ön değerlendirmedir; ekspertiz veya mekanik güvenlik raporu değildir."
}
```

> **Açık kararlar:** `category` değerleri, `photo_index` başlangıcı (0/1) ve "motosiklet değil" durumu (A-14); `disclaimer` metninin AI yerine uygulamada sabit olması (A-15). Örnekteki değerler bu kararlar verilene kadar kesin değildir. Liste: `docs/ACIK_KARARLAR.md`.

## Doğrulama kuralları

- `overall_risk`: `low | medium | high | insufficient_evidence`
- `evidence_quality`: `good | limited | poor`
- `findings` eleman sayısı ve metin uzunluğu sınırlandırılır.
- `severity`: `low | medium | high | unknown`
- `confidence`: `low | medium | high`
- `photo_index`, yüklenen fotoğraf dizisinin sınırları içinde olmalıdır.
- `not_assessable` ve `buyer_checklist` alanlarının boyutu sınırlanır.
- Modelin döndürdüğü HTML, Markdown linki veya script çalıştırılmaz; metin güvenli biçimde render edilir.
- Geçersiz veya eksik çıktı kullanıcıya kesin rapor gibi gösterilmez. Kontrollü hata üretilir ve analiz `failed` durumuna alınır.
- AI'dan fiyat/ekspertiz hükmü istenmez. Piyasa verisi özelliği ancak güvenilir, lisanslı ve tarihli veri kaynağı bulunursa ayrı fazda ele alınır.
