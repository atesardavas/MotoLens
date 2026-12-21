# Architecture Rules

> Motolens Next.js katmanları, TypeScript ve veri akışı kuralları. — Her oturumda otomatik yüklenir.

- Next.js App Router kullan. Sunucu bileşenleri varsayılan; yalnızca etkileşim gerektiğinde `use client` ekle.
- Akış: UI → server action/route handler → Zod validation → service layer → Supabase/AI adapter.
- İş mantığını React bileşenlerine veya sayfa dosyalarına yığma.
- Supabase'in kullanıcı oturumlu ve yönetici (secret anahtar) sunucu istemcilerini ayrı modüllerde yapılandır. MVP'de tarayıcı istemcisi kullanma; `HttpOnly` oturum çerezini okuyamaz.
- AI sağlayıcıya özel SDK çağrılarını tek adaptör modülünde tut; UI'dan doğrudan AI API çağrısı yapma.
- İstek/yanıt DTO'ları ve veritabanı tipleri açıkça tanımlı olsun; `unknown` değerleri daraltmadan kullanma.
- Hata durumlarını kontrollü tür/kodlarla ele al; kullanıcıya iç stack trace gösterme.
- Server-only modüllere `server-only` koruması eklemeyi değerlendir; sır içeren modül client import edilememeli.
- Veri erişim fonksiyonları kullanıcı bağlamı ve sahiplik kontrolünü açıkça taşımalı.
- Büyük refactor yapmadan önce nedenini açıkla; aktif faz için gereken minimum değişikliği tercih et.
