import { PageLink } from "./page-link";

/** Uygulama içinden tanıtım sayfalarına kısa yol */
export function GuideLinks() {
  return (
    <section className="bg-card grid gap-2 rounded-lg p-4 md:p-6">
      <h2 className="text-xl">Motosikleti görmeye mi gidiyorsun?</h2>
      <p className="max-w-prose">
        Rehberde satıcıya soracakların, yerinde bakacağın yedi nokta ve evrak
        kontrolü var.
      </p>
      <PageLink href="/rehber">Alım rehberini oku</PageLink>
    </section>
  );
}
