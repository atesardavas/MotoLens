# Yalnızca sunucuda çalışan kod

Gizli anahtar kullanan her modül bu klasöre konur ve ilk satırı şudur:

```ts
import "server-only";
```

Bu satır olduğunda, modül yanlışlıkla tarayıcı koduna eklenirse `npm run build` hata verir. Böylece anahtar tarayıcıya ulaşmaz.

`ai/`: sağlayıcı arayüzü, prompt, çıktı şeması ve sınırlar. Sağlayıcıya özel kod yalnızca oradadır.
