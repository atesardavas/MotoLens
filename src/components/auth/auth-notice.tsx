import { CircleCheck, Info } from "lucide-react";

import { Alert } from "@/components/ui/alert";
import type { Message } from "@/lib/form-state";

export type Notice = Message & { tone: "info" | "success" | "warning" };

/** Adresteki ?durum= değerini hazır bir metne çevirir; değerin kendisi ekrana yazılmaz. */
export function pickNotice(
  value: string | string[] | undefined,
  notices: ReadonlyMap<string, Notice>,
): Notice | undefined {
  return typeof value === "string" ? notices.get(value) : undefined;
}

export function AuthNotice({ notice }: { notice: Notice | undefined }) {
  if (!notice) return null;
  const Icon = notice.tone === "success" ? CircleCheck : Info;
  return (
    <Alert
      tone={notice.tone}
      icon={<Icon className="size-5" />}
      title={notice.title}
    >
      <p>{notice.description}</p>
    </Alert>
  );
}
