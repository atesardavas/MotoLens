# AI Sağlayıcı Karşılaştırması (A-18)

**Durum:** Kapandı → K-39: Google Gemini, ücretsiz katman. Aşağıdaki öneri ödev kapsamından (K-38) öncedir.
**Tarih:** 23.12.2026

Token, AI'ın metin ve görseli böldüğü küçük parçadır; ücret token sayısına göre alınır.

## Karşılaştırma

| Seçenek | Fiyat, 1M token (giriş / çıkış) | Analiz başına tahmin | Veri saklama ve eğitim | Kaynak |
|---|---|---:|---|---|
| Claude Sonnet 5.6 | $2 / $10 | ~$0,10 | İçerik varsayılan olarak saklanmaz; izinsiz eğitimde kullanılmaz | Resmi sayfa açıldı |
| Claude Opus 5.6 | $4 / $20 | ~$0,21 | 30 gün saklama zorunlu; izinsiz eğitimde kullanılmaz | Resmi sayfa açıldı |
| Claude Haiku 5.5 | $0,10 / $0,50 (100 bin token'a kadar) | ~$0,005 | Sonnet ile aynı | Resmi sayfa açıldı |
| OpenAI GPT-5.4 mini | $0,75 / $4,50 | ~$0,04 | Kötüye kullanım kayıtları 30 güne kadar | **Yalnızca arama özeti** |
| Google Gemini 3.8 Flash | 31.12.2026'ya kadar $0,75 giriş; sonra $1,50 / $7,50 | ~$0,08 (ocak fiyatı) | Ücretli kullanımda ürün geliştirmede kullanılmaz; 55 gün saklama | **Yalnızca arama özeti** |

**Tahminin varsayımı:** 6 fotoğraf (2048×1536; Claude'da fotoğraf başına yaklaşık 4.070 token), toplam 27 bin giriş ve 5 bin çıkış token'ı. OpenAI ve Google görseli farklı sayar; onların tahmini daha belirsizdir. **Hiçbiri ölçülmedi.** En kötü durumda (iki deneme) tutar ikiye katlanır.

## Bilinmeyenler

- Türkçe çıktı ve hasar bulma kalitesi, yanıt süresi: **KANIT YOK.** Anahtar ve izinli fotoğraflarla (A-16) denenecek.
- `developers.openai.com`, `ai.google.dev` ve `privacy.claude.com` bu ortamdan açılamadı. Bu sağlayıcılar seçilirse sayfaları önce okunmalıdır.
- Claude API'de işleme yeri varsayılan olarak "global"dir. Hangi seçenek olursa olsun fotoğraf yurt dışına çıkabilir (K-05). KVKK için uzman görüşü FAZ-11'dedir.

## Öneri

Claude Sonnet 5.6: görsel kabul eder, JSON şemasını zorlayabilir ve 30 gün saklama zorunluluğu olan modellerden değildir. Türkiye desteklenen ülkeler listesindedir (arama özeti). Kalite yeterli çıkarsa Haiku 5.5 daha ucuz seçenek olarak denenebilir. Öneriyi yapan Claude da Anthropic ürünüdür; karar verirken bu dikkate alınmalıdır.

## Kaynaklar

- https://platform.claude.com/docs/en/about-claude/pricing
- https://platform.claude.com/docs/en/manage-claude/api-and-data-retention
- https://platform.claude.com/docs/en/build-with-claude/vision
- https://platform.claude.com/docs/en/api/supported-regions
- https://developers.openai.com/api/docs/models/gpt-5.4-mini · https://developers.openai.com/api/docs/guides/your-data
- https://ai.google.dev/gemini-api/docs/whats-new-gemini-3.8 · https://ai.google.dev/gemini-api/docs/usage-policies · https://ai.google.dev/gemini-api/terms
