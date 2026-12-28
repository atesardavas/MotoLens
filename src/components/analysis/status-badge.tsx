import {
  CircleCheck,
  CircleX,
  Clock,
  FilePen,
  ScanSearch,
  Trash2,
  type LucideIcon,
} from "lucide-react";

import { Badge, type BadgeTone } from "@/components/ui/badge";
import type { ListedStatus } from "@/lib/analysis";

const statuses: Record<
  ListedStatus,
  { label: string; tone: BadgeTone; icon: LucideIcon }
> = {
  draft: { label: "Taslak", tone: "neutral", icon: FilePen },
  pending: { label: "Sırada", tone: "neutral", icon: Clock },
  processing: { label: "İnceleniyor", tone: "info", icon: ScanSearch },
  completed: { label: "Rapor hazır", tone: "success", icon: CircleCheck },
  failed: { label: "Tamamlanamadı", tone: "danger", icon: CircleX },
  deleting: { label: "Silme yarım kaldı", tone: "danger", icon: Trash2 },
};

export function StatusBadge({ status }: { status: ListedStatus }) {
  const { label, tone, icon } = statuses[status];
  return (
    <Badge tone={tone} icon={icon}>
      {label}
    </Badge>
  );
}
