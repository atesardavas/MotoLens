import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type MessagePanelProps = {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
};

/** Boş ve hata durumları: ne oldu, neden, şimdi ne yapabilirsin. */
export function MessagePanel({
  icon: Icon,
  title,
  description,
  action,
}: MessagePanelProps) {
  return (
    <section className="border-input grid justify-items-start gap-3 rounded-lg border border-dashed p-6 md:p-8">
      <Icon aria-hidden className="text-primary size-6" />
      <h2 className="text-xl">{title}</h2>
      <p className="max-w-prose">{description}</p>
      {action}
    </section>
  );
}
