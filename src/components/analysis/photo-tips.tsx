import { PHOTO_MAX_COUNT } from "@/lib/photo";

const angles = [
  "Sağ yan",
  "Sol yan",
  "Ön",
  "Arka",
  "Motor bölgesi",
  "Gösterge",
];

/** Hangi açıların işe yaradığını anlatır; hiçbiri zorunlu değildir. */
export function PhotoTips() {
  return (
    <section className="grid content-start gap-3">
      <h2 className="text-xl">Hangi fotoğraflar işe yarar?</h2>
      <p className="max-w-prose">
        En fazla {PHOTO_MAX_COUNT} fotoğraf ekleyebilirsin. Hepsi zorunlu değil,
        ama her açı raporda daha az “görülemedi” demektir.
      </p>
      <ul className="grid grid-cols-2 gap-x-6">
        {angles.map((angle) => (
          <li key={angle} className="border-b py-2">
            {angle}
          </li>
        ))}
      </ul>
      <p className="text-muted-foreground max-w-prose">
        Gündüz ışığında ve yakından çekilmiş fotoğraflar daha net sonuç verir.
        Plaka, yüz ve adres görünmemesine dikkat et.
      </p>
    </section>
  );
}
