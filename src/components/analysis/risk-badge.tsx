import {
  CircleArrowDown,
  CircleQuestionMark,
  OctagonAlert,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";

import { Badge, type BadgeTone } from "@/components/ui/badge";
import type { RiskLevel } from "@/lib/analysis";

const risks: Record<
  RiskLevel,
  { label: string; tone: BadgeTone; icon: LucideIcon }
> = {
  // Onay işareti kullanılmaz: "düşük risk" "alabilirsin" demek değildir.
  low: { label: "Düşük risk", tone: "risk-low", icon: CircleArrowDown },
  medium: { label: "Orta risk", tone: "risk-medium", icon: TriangleAlert },
  high: { label: "Yüksek risk", tone: "risk-high", icon: OctagonAlert },
  insufficient_evidence: {
    label: "Yetersiz kanıt",
    tone: "risk-unknown",
    icon: CircleQuestionMark,
  },
};

export function RiskBadge({ level }: { level: RiskLevel }) {
  const { label, tone, icon } = risks[level];
  return (
    <Badge tone={tone} icon={icon}>
      {label}
    </Badge>
  );
}
