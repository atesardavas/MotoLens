
# Claude Prompt — İlk Proje Analizi

Aşağıdaki Motolens proje dosyalarını incele: `README.md`, `PROJE_BILGISI.md`, `ROADMAP.md`, `TEKNOLOJI_KARARLARI.md`, `VERI_MODELI_TASLAGI.md`, `AI_ANALIZ_CIKTISI.md`, `CLAUDE.md` ve `.claude/rules/`.

Ben yazılım geliştirmeye yeni başlayan bir öğrenciyim. Bu aşamada senden kod yazmanı istemiyorum. Görevin proje planını bağımsız biçimde denetlemek.

Şunları yap:
1. Ürün hedefi ve MVP kapsamının tutarlılığını kontrol et.
2. AutoLens'ten esinlenilen özelliklerin Motolens'e uygun ve özgün şekilde uyarlandığını kontrol et.
3. Teknoloji seçiminin başlangıç seviyesi ve proje ihtiyacı için uygunluğunu değerlendir.
4. Güvenlik, gizlilik, dosya yükleme, Supabase RLS, AI maliyeti ve yanlış/abartılı AI iddiaları açısından kritik riskleri bul.
5. Faz bağımlılıklarında eksik veya yanlış sıra var mı kontrol et.
6. 4 temel ilkenin (`docs/DORT_TEMEL_ILKE.md`) bütçe ve kurallarının bu proje için gerçekçi olup olmadığını değerlendir.
7. Gereksiz kapsamı ve MVP'den çıkarılması gereken işleri belirt.

Çıktı biçimi:
- **Blokerler:** Kodlamaya başlamadan çözülmesi gereken konular.
- **Önemli iyileştirmeler:** Şimdi belgelerde yapılması gerekenler.
- **Sonraya bırakılacaklar:** MVP'yi büyütmemesi gereken konular.
- **Kararlar:** Önerdiğin net kararlar ve kısa gerekçeleri.
- **FAZ-00 uygulama promptu:** Yeni bir Claude Code oturumunda kullanılacak tek parça, kopyalanabilir prompt.

Var olmayan özellik veya kaynak uydurma. Emin olmadığın noktayı “doğrulanmalı” olarak işaretle. Projeyi baştan tasarlama; sağlam ve küçük düzeltmeleri tercih et.
