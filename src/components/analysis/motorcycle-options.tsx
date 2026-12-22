"use client"; // Seçim yapılmadan gönderilirse nedenini gösterir.

import { useState } from "react";

import type { Motorcycle } from "@/lib/analysis";
import { formatKm, formatPrice } from "@/lib/format";

type MotorcycleOptionsProps = {
  motorcycles: Motorcycle[];
  disabled?: boolean;
};

export function MotorcycleOptions({
  motorcycles,
  disabled = false,
}: MotorcycleOptionsProps) {
  const [missing, setMissing] = useState(false);

  return (
    <fieldset
      disabled={disabled}
      aria-describedby="motosiklet-hatasi"
      className="grid gap-3"
    >
      <legend className="mb-3 font-semibold">Hangi motosiklet?</legend>
      {motorcycles.map((motorcycle) => (
        <label
          key={motorcycle.id}
          className="border-input bg-card has-checked:border-primary has-checked:outline-primary has-disabled:bg-muted flex min-h-11 flex-wrap items-center gap-x-4 gap-y-0.5 rounded-md border p-4 has-checked:outline-2 has-checked:-outline-offset-2"
        >
          <input
            type="radio"
            name="motorcycleId"
            value={motorcycle.id}
            required
            className="accent-primary size-5 shrink-0"
            onInvalid={(event) => {
              event.preventDefault();
              setMissing(true);
            }}
            onChange={() => setMissing(false)}
          />
          <span className="font-semibold">{motorcycle.name}</span>
          <span className="text-muted-foreground flex w-full flex-wrap gap-x-4 pl-9 text-sm">
            <span>{motorcycle.modelYear} model</span>
            <span>{formatKm(motorcycle.mileageKm)}</span>
            <span>{formatPrice(motorcycle.askingPrice)}</span>
          </span>
        </label>
      ))}
      <p
        id="motosiklet-hatasi"
        className="text-danger min-h-6 text-sm font-semibold"
      >
        {missing ? "Devam etmek için bir motosiklet seç." : null}
      </p>
    </fieldset>
  );
}
