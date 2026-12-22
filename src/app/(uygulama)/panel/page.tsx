import { CircleCheck, ClipboardList, CloudOff } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import {
  AnalysisList,
  AnalysisListSkeleton,
} from "@/components/analysis/analysis-list";
import { NewAnalysisAction } from "@/components/analysis/new-analysis-action";
import { RiskLegend } from "@/components/analysis/risk-legend";
import { MessagePanel } from "@/components/layout/message-panel";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/server/session";
import { mockAnalyses } from "@/mocks/data";
import { PrototypeBar } from "@/mocks/prototype-bar";
import { parseScreenState } from "@/mocks/screen-state";

export const metadata: Metadata = { title: "Panel" };

const STATES = ["dolu", "bos", "yukleniyor", "hata", "devre-disi"] as const;

export default async function DashboardPage({
  searchParams,
}: PageProps<"/panel">) {
  await requireUser("/panel");
  const { durum, bildirim } = await searchParams;
  const state = parseScreenState(durum, STATES);

  return (
    <>
      <PrototypeBar path="/panel" states={STATES} current={state} />
      <PageHeader
        title="Panel"
        description="Almayı düşündüğün motosikletlerin son durumu."
        // Boş durumda eylem panelin içindedir; ekranda tek birincil buton kalır.
        action={
          state === "bos" ? null : (
            <NewAnalysisAction disabled={state === "devre-disi"} />
          )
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
            <Link
              href="/analizler"
              className="text-primary inline-flex min-h-11 items-center underline underline-offset-4"
            >
              Tüm analizleri gör
            </Link>
          </div>
          {state === "yukleniyor" ? <AnalysisListSkeleton /> : null}
          {state === "bos" ? (
            <MessagePanel
              icon={ClipboardList}
              title="Henüz analizin yok"
              description="İlk analizin için motosikletin bilgileri ve en az bir fotoğraf yeterli."
              action={
                <Link href="/analizler/yeni" className={buttonVariants()}>
                  İlk analizini başlat
                </Link>
              }
            />
          ) : null}
          {state === "hata" ? (
            <MessagePanel
              icon={CloudOff}
              title="Analizlerin yüklenemedi"
              description="Bağlantı kesilmiş olabilir. Kayıtların silinmedi; sayfayı yeniden dene."
              action={
                <Link
                  href="/panel"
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
        </section>

        <div className="xl:col-span-4">
          <RiskLegend />
        </div>
      </div>
    </>
  );
}
