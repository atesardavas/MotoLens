import { CircleCheck, ClipboardList, CloudOff } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AnalysisList } from "@/components/analysis/analysis-list";
import { DeleteAnalysis } from "@/components/analysis/delete-analysis";
import { MessagePanel } from "@/components/layout/message-panel";
import { PageHeader } from "@/components/layout/page-header";
import { Pagination } from "@/components/layout/pagination";
import { RetryLink } from "@/components/layout/retry-link";
import { Alert } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import { COMPARISON_PATH } from "@/lib/comparison";
import { parsePageNumber } from "@/lib/page-number";
import { listAnalyses } from "@/lib/server/analysis-service";
import { requireUser } from "@/lib/server/session";

import { pageIntros } from "../../page-intros";

export const metadata: Metadata = { title: pageIntros.analyses.title };

export default async function AnalysesPage({
  searchParams,
}: PageProps<"/analizler">) {
  const user = await requireUser("/analizler");
  const { sayfa, bildirim } = await searchParams;
  const page = parsePageNumber(sayfa);
  const isDeleted = bildirim === "silindi";
  const { data } = await listAnalyses(user.id, { page });
  const isEmpty = data?.items.length === 0;
  // Son sayfadaki tek kayıt silinmiş olabilir.
  if (isEmpty && page > 1) {
    redirect(isDeleted ? "/analizler?bildirim=silindi" : "/analizler");
  }

  return (
    <>
      <PageHeader
        // Silinen satırın düğmesi kaybolur; başlık yenilenir ve focus ona geçer.
        key={data?.items.map(({ id }) => id).join()}
        {...pageIntros.analyses}
        // Boş ve hata durumunda eylem panelin içindedir; tek birincil buton kalır.
        action={
          data && !isEmpty ? (
            <div className="flex flex-wrap gap-3">
              <Link href="/analizler/yeni" className={buttonVariants()}>
                Yeni analiz başlat
              </Link>
              {data.items.some(({ status }) => status === "completed") ? (
                <Link
                  href={COMPARISON_PATH}
                  className={buttonVariants({ variant: "secondary" })}
                >
                  Karşılaştır
                </Link>
              ) : null}
            </div>
          ) : null
        }
      />
      {isDeleted ? (
        <div className="mb-6">
          <Alert
            tone="success"
            live="status"
            icon={<CircleCheck className="size-5" />}
            title="Analiz ve fotoğrafları silindi"
          />
        </div>
      ) : null}
      {data === null ? (
        <MessagePanel
          icon={CloudOff}
          title="Geçmişin yüklenemedi"
          description="Bağlantı kesilmiş olabilir. Kayıtların silinmedi; sayfayı yeniden dene."
          action={<RetryLink href="/analizler" />}
        />
      ) : isEmpty ? (
        <MessagePanel
          icon={ClipboardList}
          isEmptyState
          title="Geçmişin boş"
          description="Başlattığın her analiz burada durur. Sayfadan ayrılsan bile sonucu sonra açabilirsin."
          action={
            <Link href="/analizler/yeni" className={buttonVariants()}>
              Yeni analiz başlat
            </Link>
          }
        />
      ) : (
        <>
          <AnalysisList
            items={data.items}
            renderAction={({ id, motorcycleName, status }) => (
              <DeleteAnalysis
                id={id}
                motorcycleName={motorcycleName}
                isDraft={status === "draft"}
                listPage={page}
              />
            )}
          />
          <Pagination path="/analizler" page={page} hasNext={data.hasNext} />
        </>
      )}
    </>
  );
}
