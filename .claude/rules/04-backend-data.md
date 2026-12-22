---
paths:
  - "src/app/api/**/*.{ts,tsx}"
  - "src/app/auth/**/*.{ts,tsx}"
  - "src/app/**/actions.ts"
  - "src/proxy.ts"
  - "src/lib/server/**/*.{ts,tsx}"
  - "src/lib/supabase/**/*.{ts,tsx}"
  - "supabase/**/*.sql"
---

# Backend / Data Rules

> Motolens server route, Supabase, SQL ve AI backend kuralları. — Yalnızca eşleşen dosyalarla çalışırken yüklenir.

- Server route/action girişinde session, input schema, ownership ve rate limit kontrolü yap.
- Veritabanı değişikliklerini sıralı migration dosyalarıyla yönet; production DB'yi el ile değiştiren çözüm üretme.
- Her kullanıcıya özel tabloda RLS ve owner policy yaz; iki kullanıcıyla çapraz erişimi test et.
- Storage path kullanıcı/analiz kapsamı taşımalı; path'ten gelen kullanıcı ID'sine tek başına güvenme.
- DB sorgularında yalnızca gerekli sütunları al; liste ekranlarında sayfalama/limit kullan.
- AI sağlayıcı anahtarı server-only ortam değişkeninden okunmalı.
- AI yanıtını Zod ile parse et; hatalı yanıtta `completed` yazma.
- Dış servislerde timeout, kontrollü retry ve idempotency ihtiyacını değerlendir.
- Loglara kişisel içerik, fotoğraf URL'si, auth header veya API key yazma.
