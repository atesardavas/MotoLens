# Yalnızca sunucuda çalışan kod

Gizli anahtar kullanan her modül bu klasöre konur ve ilk satırı şudur:

```ts
import "server-only";
```

Bu satır olduğunda, modül yanlışlıkla tarayıcı koduna eklenirse `npm run build` hata verir. Böylece anahtar tarayıcıya ulaşmaz.

Klasör FAZ-01'de hazırlandı. İlk modüller FAZ-03'te eklenecek.
