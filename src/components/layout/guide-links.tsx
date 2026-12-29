import { PageLink } from "./page-link";

/**
 * Uygulama içinden rehbere kısa yol. Metin kısa kalmalıdır: panelde veritabanından sonra
 * gelir; ekranın en büyük metni olursa ana içerik (LCP) gecikir (ölçüldü).
 */
export function GuideLinks() {
  return (
    <section className="bg-card grid gap-2 rounded-lg p-4 md:p-6">
      <h2 className="text-xl">Motosikleti görmeye mi gidiyorsun?</h2>
      <p>Sorular, yedi kontrol noktası ve evrak listesi rehberde.</p>
      <PageLink href="/rehber">Alım rehberini oku</PageLink>
    </section>
  );
}
