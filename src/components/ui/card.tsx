import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

const tones = {
  /** Beyaz panel */
  solid: "bg-card border",
  /** Kesik çizgi: fotoğraftan görülemeyen veya henüz olmayan içerik */
  unseen: "border-input border border-dashed",
} as const;

type CardProps = ComponentProps<"section"> & { tone?: keyof typeof tones };

export function Card({ tone = "solid", className, ...props }: CardProps) {
  return (
    <section
      data-slot="card"
      className={cn("rounded-lg p-4 md:p-6", tones[tone], className)}
      {...props}
    />
  );
}
