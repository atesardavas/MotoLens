# Değişiklik Kaydı

## 1.2 — 15.12.2026 · Cursor'dan Claude Code'a geçiş
- GitHub için `.gitignore` ve `.claude/rules/08-git-workflow.md` (faz dalları, commit mesaj biçimi, sır güvenliği) eklendi.
- Projede artık Cursor kullanılmıyor; planlama, kodlama, test ve denetim **Claude Code** ile yapılıyor.
- `.cursor/rules/*.mdc` dosyaları `.claude/rules/*.md` dosyalarına taşındı. Her oturumda geçerli olan kurallar başlık bölümü (frontmatter) olmadan yazıldı; belirli dosyalara özel kurallarda Cursor'un `globs` alanı yerine Claude'un `paths` alanı kullanıldı.
- `CLAUDE.md` geliştirici + denetçi rolüne göre yeniden yazıldı. Oturumlar iki türe ayrıldı: **uygulama** ve **denetim**.
- README'deki çalışma düzeni, faz döngüsü ve "Şu an ne yapmalısın?" adımları Claude Code'a göre güncellendi.
- Faz dosyalarındaki "Cursor'a verilecek prompt" başlıkları "Claude Code'a verilecek prompt" oldu.
- `prompts/` dosyalarındaki Cursor atıfları kaldırıldı. Denetimin ayrı ve temiz bir oturumda yapılması kural olarak yazıldı.
- Kaynaklar: Cursor Rules bağlantısının yerine Claude Code CLAUDE.md / `.claude/rules/` belgeleri eklendi.

## 1.1 — 15.12.2026 · Final Proje Dosyası C aşaması b ve d maddeleri

### C-b) Teknolojiler ve sürümleri
- `TEKNOLOJI_KARARLARI.md` dosyasına **“Sürüm kararları”** tablosu eklendi: Node.js 26 LTS, Next.js 16.5, React 19, TypeScript 6.0, Tailwind CSS 4.3, Zod 4, Vitest 4, Playwright 1.65 ve diğerleri.

### C-d) 4 temel ilke
- **Yeni:** `docs/DORT_TEMEL_ILKE.md` — öncelik ve çatışma kuralı, ölçülebilir bütçeler, faz × ilke matrisi, faz sonu kontrol listesi.
- **Yeni kurallar:** `06-performance.md` (ii) ve `07-frontend-design-quality.md` (iv).
- **Yeniden yazıldı:** `03-ux-accessibility.md` (iii) ve `01-security.md` (i).
- **Güncellendi:** `00-core.md` — 4 ilkenin öncelik sırası ve her yanıtta “4 ilke raporu” zorunluluğu.
- **13 faz dosyası:** Her fazda tekrarlanan genel bölümün yerine o faza özel **“4 Temel İlke Kontrolü”** bölümü yazıldı.
- Kural dosyalarının baştaki boş satırları silindi; bu boşluklar başlık bölümünün okunmasını bozuyordu.
