import {
  CircleCheck,
  CircleX,
  Clock,
  ScanSearch,
  type LucideIcon,
} from "lucide-react";

import { Badge, type BadgeTone } from "@/components/ui/badge";
import type { AnalysisStatus } from "@/lib/analysis";

const statuses: Record<
  AnalysisStatus,
  { label: string; tone: BadgeTone; icon: LucideIcon }
> = {
  pending: { label: "Sırada", tone: "neutral", icon: Clock },
  processing: { label: "İnceleniyor", tone: "info", icon: ScanSearch },
  completed: { label: "Rapor hazır", tone: "success", icon: CircleCheck },
  failed: { label: "Tamamlanamadı", tone: "danger", icon: CircleX },
};

export function StatusBadge({ status }: { status: AnalysisStatus }) {
  const { label, tone, icon } = statuses[status];
  return (
    <Badge tone={tone} icon={icon}>
      {label}
    </Badge>
  );
}
