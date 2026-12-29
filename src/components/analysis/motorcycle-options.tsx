"use client"; // Seçim yapılmadan gönderilirse nedenini gösterir.

import { useState } from "react";

import { formatKm, formatPrice } from "@/lib/format";
import { getMotorcycleName, type MotorcycleSummary } from "@/lib/motorcycle";

type MotorcycleOptionsProps = {
  motorcycles: MotorcycleSummary[];
  selectedId?: string;
  disabled?: boolean;
};

export function MotorcycleOptions({
  motorcycles,
  selectedId,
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
          className="border-input bg-background has-checked:border-primary has-checked:bg-card has-checked:outline-primary has-disabled:bg-muted flex min-h-11 flex-wrap items-center gap-x-4 gap-y-0.5 rounded-md border p-4 transition-colors has-checked:outline-2 has-checked:-outline-offset-2"
        >
          <input
            type="radio"
            name="motorcycleId"
            value={motorcycle.id}
            required
            defaultChecked={motorcycle.id === selectedId}
            className="accent-primary size-5 shrink-0"
            onInvalid={(event) => {
              event.preventDefault();
              setMissing(true);
            }}
            onChange={() => setMissing(false)}
          />
          <span className="min-w-0 flex-1 font-semibold wrap-anywhere">
            {getMotorcycleName(motorcycle)}
          </span>
          <span className="text-muted-foreground flex w-full flex-wrap gap-x-4 pl-9 text-sm">
            <span>{motorcycle.modelYear} model</span>
            {motorcycle.mileageKm === null ? null : (
              <span>{formatKm(motorcycle.mileageKm)}</span>
            )}
            {motorcycle.askingPrice === null ? null : (
              <span>
                {formatPrice(motorcycle.askingPrice, motorcycle.currency)}
              </span>
            )}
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
