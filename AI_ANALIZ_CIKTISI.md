
# AI Analiz Çıktısı — Sözleşme

Bu dosya AI sağlayıcısından beklenen uygulama içi JSON sözleşmesini tanımlar. Gerçek sağlayıcı formatına doğrudan güvenilmez; cevap sunucuda parse edilir ve Zod ile doğrulanır. Şema: `src/lib/server/ai/report-schema.ts`.

## Örnek JSON

```json
{
  "motorcycle_visible": true,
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
  ]
}
```

> `disclaimer` alanı yoktur: "ekspertiz değildir" metni uygulamada sabittir (K-35).

## Doğrulama kuralları

- `motorcycle_visible`: `false` ise `overall_risk` yalnızca `insufficient_evidence`, `findings` boş olabilir (K-34)
- `category`: `visible_damage | wear | corrosion | leak | tire | missing_or_modified_part | other`
- `overall_risk`: `low | medium | high | insufficient_evidence`
- `evidence_quality`: `good | limited | poor`
- `findings` en fazla 12. Metin sınırları: özet 1000, açıklama 600, öneri 400, başlık ve bölge 120 karakter.
- `severity`: `low | medium | high | unknown`
- `confidence`: `low | medium | high`
- `photo_index` 0'dan başlar ve yüklenen fotoğraf dizisinin sınırları içinde olmalıdır; ekranda +1 gösterilir.
- `not_assessable` en fazla 12 × 200, `buyer_checklist` 1–12 × 300 karakter. Beş sabit konu `not_assessable` listesine sunucuda eklenir (K-35); kayıtlı liste bu yüzden 17 maddeye çıkabilir.
- Kayıtlı sonuç ekrana gitmeden yeniden doğrulanır (`readReport`, K-41 ve K-42).
- HTML etiketi, bağlantı veya Markdown bağlantısı içeren çıktı reddedilir; metin yine de yalnızca düz metin olarak render edilir.
- Geçersiz veya eksik çıktı kullanıcıya kesin rapor gibi gösterilmez. Kontrollü hata üretilir ve analiz `failed` durumuna alınır.
- AI'dan fiyat/ekspertiz hükmü istenmez. Piyasa verisi özelliği ancak güvenilir, lisanslı ve tarihli veri kaynağı bulunursa ayrı fazda ele alınır.
