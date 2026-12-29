import { CircleCheck, ClipboardList, CloudOff } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { AnalysisList } from "@/components/analysis/analysis-list";
import { RiskLegend } from "@/components/analysis/risk-legend";
import { FirstSteps } from "@/components/layout/first-steps";
import { GuideLinks } from "@/components/layout/guide-links";
import { MessagePanel } from "@/components/layout/message-panel";
import { PageHeader } from "@/components/layout/page-header";
import { RetryLink } from "@/components/layout/retry-link";
import { Alert } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import { listAnalyses } from "@/lib/server/analysis-service";
import { requireUser } from "@/lib/server/session";

import { pageIntros } from "../page-intros";

export const metadata: Metadata = { title: pageIntros.panel.title };

const RECENT_COUNT = 5;

export default async function DashboardPage({
  searchParams,
}: PageProps<"/panel">) {
  const user = await requireUser("/panel");
  const [{ bildirim }, { data }] = await Promise.all([
    searchParams,
    listAnalyses(user.id, { pageSize: RECENT_COUNT }),
  ]);
  const isEmpty = data?.items.length === 0;

  return (
    <>
      <PageHeader
        {...pageIntros.panel}
        // Boş ve hata durumunda eylem panelin içindedir; tek birincil buton kalır.
        action={
          data && !isEmpty ? (
            <Link href="/analizler/yeni" className={buttonVariants()}>
              Yeni analiz başlat
            </Link>
          ) : null
        }
      />

      {bildirim === "sifre-yenilendi" ? (
        <div className="mb-6">
          <Alert
            tone="success"
            icon={<CircleCheck className="size-5" />}
            title="Şifren değişti"
          >
            <p>Diğer cihazlardaki oturumların kapatıldı.</p>
          </Alert>
        </div>
      ) : null}

      <div className="grid gap-10 xl:grid-cols-12">
        <section className="grid content-start gap-3 xl:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-x-4">
            <h2 className="text-xl">Son analizler</h2>
            {data && !isEmpty ? (
              <Link
                href="/analizler"
                className="text-primary inline-flex min-h-11 items-center underline underline-offset-4"
              >
                Tüm analizleri gör
              </Link>
            ) : null}
          </div>
          {data === null ? (
            <MessagePanel
              icon={CloudOff}
              title="Analizlerin yüklenemedi"
              description="Bağlantı kesilmiş olabilir. Kayıtların silinmedi; sayfayı yeniden dene."
              action={<RetryLink href="/panel" />}
            />
          ) : isEmpty ? (
            <>
              <MessagePanel
                icon={ClipboardList}
                isEmptyState
                title="Henüz analizin yok"
                description="İlk analizin için motosikletin bilgileri ve en az bir fotoğraf yeterli."
                action={
                  <Link href="/analizler/yeni" className={buttonVariants()}>
                    İlk analizini başlat
                  </Link>
                }
              />
              <FirstSteps />
            </>
          ) : (
            <AnalysisList items={data.items} featureLatest />
          )}
        </section>

        <div className="grid content-start gap-10 xl:col-span-4">
          <RiskLegend />
          {isEmpty ? null : <GuideLinks />}
        </div>
      </div>
    </>
  );
}
