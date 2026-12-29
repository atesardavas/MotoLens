import { StepScene } from "./drawings";

const steps = [
  {
    scene: "listing",
    title: "Motosikletin bilgilerini gir",
    text: "Marka, model, yıl, kilometre ve ilan fiyatı yeterli.",
  },
  {
    scene: "photo",
    title: "Fotoğrafları ekle",
    text: "İlandakileri kaydet veya motosikletin yanındaysan kendin çek.",
  },
  {
    scene: "workshop",
    title: "Raporu ustaya götür",
    text: "Kontrol listesini aç, maddeleri ustayla birlikte tek tek geç.",
  },
] as const;

/** İlandan ustaya giden yol; sayfada BikeCopy'nin kaynağı bulunmalıdır. */
export function StepList() {
  return (
    <ol className="grid gap-10 md:grid-cols-3 md:gap-0">
      {steps.map(({ scene, title, text }, index) => (
        <li key={title}>
          <StepScene name={scene} />
          <div className="grid grid-cols-[auto_1fr] gap-x-4 pt-5 md:pr-8">
            <span
              aria-hidden
              className="font-heading text-primary text-display font-bold"
            >
              {index + 1}
            </span>
            <div>
              <h3 className="mb-1 text-lg">
                <span className="sr-only">{index + 1}. </span>
                {title}
              </h3>
              <p>{text}</p>
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
