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

type BadgeProps = { tone?: BadgeTone; icon: LucideIcon; children: ReactNode };

// İkon zorunludur: anlam yalnızca renkle verilmez.
export function Badge({ tone = "neutral", icon: Icon, children }: BadgeProps) {
  return (
    <span
      data-slot="badge"
      className={`inline-flex w-fit items-center gap-1.5 rounded-sm border px-2 py-0.5 text-sm font-semibold ${tones[tone]}`}
    >
      <Icon aria-hidden className="size-4 shrink-0" />
      {children}
    </span>
  );
}
