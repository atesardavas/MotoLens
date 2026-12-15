---
paths:
  - "**/*.{test,spec}.{ts,tsx}"
  - "tests/**/*.{ts,tsx}"
  - "playwright.config.ts"
  - "vitest.config.ts"
---

# Testing / Quality Rules

> Motolens test, kalite kontrol ve faz teslim kuralları. — Yalnızca eşleşen dosyalarla çalışırken yüklenir.

- Yeni işlev için en az bir olumlu ve ilgili risklerde bir olumsuz test yaz.
- Auth/RLS/storage değişikliklerinde farklı kullanıcıların birbirinin verisine erişemediğini test et.
- AI parser için geçerli JSON, eksik alan, bozuk JSON ve sınır dışı değer testleri ekle.
- E2E testlerde gerçek üretim kullanıcı verisi kullanma; test hesabı ve izole ortam kullan.
- Test sonucu uydurma; komut ve çıktıyı raporla.
- Uygun fazda `lint`, `typecheck`, unit/integration/E2E ve `build` çalıştır.
- Flaky testleri görmezden gelme; nedeni ve çözümü not et.
- Faz kabul kriterleri kanıtlanmadan checkbox'ı tamamlandı yapma.
