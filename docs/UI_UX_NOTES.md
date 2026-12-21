# UI/UX Notları

Bu dosya FAZ-01'de yalnızca kurulum kaydı için açıldı. Tasarım sistemi (token değerleri, tip ölçeği, bileşen varyantları) FAZ-02'de buraya yazılır.

## shadcn/ui kurulumu

- **Tarih:** 21.12.2026
- **Araç:** `shadcn` CLI 4.24.1, stil `base-nova` (Base UI tabanlı), ayarlar `components.json`
- **Kurulan bileşen:** `Button` (`src/components/ui/button.tsx`)
- **Uyarlamalar:** varyantlar `primary | secondary | ghost | destructive`, boyutlar `sm | md | lg`, en az 44 px yükseklik. `--ring` ve `--muted-foreground` tokenları kontrast için koyulaştırıldı.

## Geçici seçimler (FAZ-02'de kesinleşecek)

- Font: Inter (`latin`, `latin-ext`)
- Renkler: shadcn'in nötr gri başlangıç değerleri
- Site simgesi: `src/app/icon.svg`
