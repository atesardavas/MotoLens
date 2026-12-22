import { ClipboardList, CloudOff } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import {
  AnalysisList,
  AnalysisListSkeleton,
} from "@/components/analysis/analysis-list";
import { NewAnalysisAction } from "@/components/analysis/new-analysis-action";
import { MessagePanel } from "@/components/layout/message-panel";
import { PageHeader } from "@/components/layout/page-header";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/server/session";
import { mockAnalyses } from "@/mocks/data";
import { PrototypeBar } from "@/mocks/prototype-bar";
import { parseScreenState } from "@/mocks/screen-state";

export const metadata: Metadata = { title: "Analizler" };

const STATES = ["dolu", "bos", "yukleniyor", "hata", "devre-disi"] as const;

export default async function AnalysesPage({
  searchParams,
}: PageProps<"/analizler">) {
  await requireUser("/analizler");
  const state = parseScreenState((await searchParams).durum, STATES);

  return (
    <>
      <PrototypeBar path="/analizler" states={STATES} current={state} />
      <PageHeader
        title="Analizler"
        description="En yeni analiz en üstte."
        action={
          state === "bos" ? null : (
            <NewAnalysisAction disabled={state === "devre-disi"} />
          )
        }
      />
      {state === "yukleniyor" ? <AnalysisListSkeleton /> : null}
      {state === "bos" ? (
        <MessagePanel
          icon={ClipboardList}
          title="Geçmişin boş"
          description="Başlattığın her analiz burada durur. Sayfadan ayrılsan bile sonucu sonra açabilirsin."
          action={
            <Link href="/analizler/yeni" className={buttonVariants()}>
              Yeni analiz başlat
            </Link>
          }
        />
      ) : null}
      {state === "hata" ? (
        <MessagePanel
          icon={CloudOff}
          title="Geçmişin yüklenemedi"
          description="Bağlantı kesilmiş olabilir. Kayıtların silinmedi; sayfayı yeniden dene."
          action={
            <Link
              href="/analizler"
              className={buttonVariants({ variant: "secondary" })}
            >
              Tekrar dene
            </Link>
          }
        />
      ) : null}
      {state === "dolu" || state === "devre-disi" ? (
        <AnalysisList items={mockAnalyses} />
      ) : null}
    </>
  );
}
