import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

const tones = {
  neutral: "border-border bg-muted text-foreground",
  info: "border-info bg-info-soft text-info",
  success: "border-success bg-success-soft text-success",
  danger: "border-danger bg-danger-soft text-danger",
  "risk-low": "border-risk-low bg-risk-low-soft text-risk-low",
  "risk-medium": "border-risk-medium bg-risk-medium-soft text-risk-medium",
  "risk-high": "border-risk-high bg-risk-high-soft text-risk-high",
  // Kesik çizgi "görülemedi" demektir (bkz. Card "unseen").
  "risk-unknown":
    "border-risk-unknown border-dashed bg-risk-unknown-soft text-risk-unknown",
} as const;

export type BadgeTone = keyof typeof tones;

const sizes = {
  md: { badge: "gap-1.5 px-2 py-0.5 text-sm", icon: "size-4" },
  /** Ekranın ana sonucu */
  lg: { badge: "gap-2 px-3 py-1.5 text-xl", icon: "size-6" },
} as const;

type BadgeProps = {
  tone?: BadgeTone;
  size?: keyof typeof sizes;
  icon: LucideIcon;
  children: ReactNode;
};

// İkon zorunludur: anlam yalnızca renkle verilmez.
export function Badge({
  tone = "neutral",
  size = "md",
  icon: Icon,
  children,
}: BadgeProps) {
  return (
    <span
      data-slot="badge"
      className={`inline-flex w-fit items-center rounded-sm border font-semibold ${sizes[size].badge} ${tones[tone]}`}
    >
      <Icon aria-hidden className={`shrink-0 ${sizes[size].icon}`} />
      {children}
    </span>
  );
}
