import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { MotorcycleArrival } from "./motorcycle-drawing";

type MessagePanelProps = {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
  /** Boş durumda motosiklet gelir; hata durumunda kullanılmaz. */
  isEmptyState?: boolean;
};

/** Boş ve hata durumları: ne oldu, neden, şimdi ne yapabilirsin. */
export function MessagePanel({
  icon: Icon,
  title,
  description,
  action,
  isEmptyState = false,
}: MessagePanelProps) {
  return (
    <section
      className={`overflow-clip rounded-lg ${
        isEmptyState ? "bg-card" : "border-input border-2 border-dashed"
      }`}
    >
      {isEmptyState ? (
        <div className="surface-hero pt-4">
          <MotorcycleArrival className="mx-auto max-w-xl" />
        </div>
      ) : null}
      <div className="grid justify-items-start gap-3 p-6 md:p-8">
        {isEmptyState ? null : (
          <Icon aria-hidden className="text-primary size-6" />
        )}
        <h2 className="text-xl">{title}</h2>
        <p className="max-w-prose">{description}</p>
        {action}
      </div>
    </section>
  );
}
