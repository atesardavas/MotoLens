import { CloudOff } from "lucide-react";

import { MessagePanel } from "@/components/layout/message-panel";
import { PageHeader } from "@/components/layout/page-header";
import { RetryLink } from "@/components/layout/retry-link";

export function MotorcycleLoadError({ retryHref }: { retryHref: string }) {
  return (
    <>
      <PageHeader title="Motosiklet" />
      <MessagePanel
        icon={CloudOff}
        title="Kayıt yüklenemedi"
        description="Bağlantı kesilmiş olabilir. Kaydın silinmedi; sayfayı yeniden dene."
        action={<RetryLink href={retryHref} />}
      />
    </>
  );
}
