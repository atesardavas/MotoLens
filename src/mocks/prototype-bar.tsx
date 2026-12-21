import { FlaskConical } from "lucide-react";
import Link from "next/link";

import { screenStateLabels, type ScreenState } from "./screen-state";

type PrototypeBarProps = {
  path: string;
  states: readonly ScreenState[];
  current: ScreenState;
  note?: string;
};

/** MOCK — ekrandaki verinin uydurma olduğunu söyler ve durumlar arasında geçiş sağlar. */
export function PrototypeBar({
  path,
  states,
  current,
  note = "Buradaki bilgiler uydurmadır; hiçbir şey kaydedilmez.",
}: PrototypeBarProps) {
  return (
    <details
      data-mock
      className="bg-muted mb-6 rounded-md px-4 text-sm md:mb-8"
    >
      <summary className="flex min-h-11 items-center gap-2 font-semibold">
        <FlaskConical aria-hidden className="size-4 shrink-0" />
        Prototip: örnek veri (mock)
      </summary>
      <p>{note}</p>
      <ul className="flex flex-wrap gap-x-4 pb-2">
        {states.map((state) => (
          <li key={state}>
            <Link
              href={state === states[0] ? path : `${path}?durum=${state}`}
              aria-current={state === current ? "true" : undefined}
              prefetch={false}
              className="text-primary inline-flex min-h-11 items-center underline underline-offset-4 aria-[current=true]:font-semibold aria-[current=true]:no-underline"
            >
              {screenStateLabels[state]}
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}
