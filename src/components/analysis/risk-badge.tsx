import {
  CircleArrowDown,
  CircleQuestionMark,
  OctagonAlert,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import type { ComponentProps } from "react";

import { Badge, type BadgeTone } from "@/components/ui/badge";
import { severityLabels, type RiskLevel, type Severity } from "@/lib/analysis";

type Look = { tone: BadgeTone; icon: LucideIcon };

// Onay işareti kullanılmaz: "düşük risk" "alabilirsin" demek değildir.
const looks: Record<Severity, Look> = {
  low: { tone: "risk-low", icon: CircleArrowDown },
  medium: { tone: "risk-medium", icon: TriangleAlert },
  high: { tone: "risk-high", icon: OctagonAlert },
  unknown: { tone: "risk-unknown", icon: CircleQuestionMark },
};

const risks: Record<RiskLevel, Look & { label: string }> = {
  low: { ...looks.low, label: "Düşük risk" },
  medium: { ...looks.medium, label: "Orta risk" },
  high: { ...looks.high, label: "Yüksek risk" },
  insufficient_evidence: { ...looks.unknown, label: "Yetersiz kanıt" },
};

type RiskBadgeProps = {
  level: RiskLevel;
  size?: ComponentProps<typeof Badge>["size"];
};

export function RiskBadge({ level, size }: RiskBadgeProps) {
  const { label, tone, icon } = risks[level];
  return (
    <Badge tone={tone} icon={icon} size={size}>
      {label}
    </Badge>
  );
}

/** Tek bulgunun önemi: "Sorun gerçekse ne kadar ciddi?" */
export function SeverityBadge({ severity }: { severity: Severity }) {
  const { tone, icon } = looks[severity];
  return (
    <Badge tone={tone} icon={icon}>
      {severityLabels[severity]}
    </Badge>
  );
}
