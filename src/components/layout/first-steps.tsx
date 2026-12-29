import { StepList } from "@/components/home/step-list";

import { BikeDefinition } from "./motorcycle-drawing";
import { PageLink } from "./page-link";

/** İlk kez giren kullanıcıya yol gösterir; boş panelde ve boş motosiklet listesinde durur. */
export function FirstSteps() {
  return (
    <section className="relative grid gap-6 pt-6">
      <BikeDefinition />
      <h2 className="text-xl">Nasıl ilerleyeceksin?</h2>
      <StepList />
      <div className="flex flex-wrap gap-x-8 border-t pt-3">
        <PageLink href="/ornek-rapor">Örnek raporu gez</PageLink>
        <PageLink href="/rehber">Alım rehberini oku</PageLink>
      </div>
    </section>
  );
}
