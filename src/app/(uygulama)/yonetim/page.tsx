import { ChartNoAxesColumn, CloudOff } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { StatusBadge } from "@/components/analysis/status-badge";
import { MessagePanel } from "@/components/layout/message-panel";
import { PageHeader } from "@/components/layout/page-header";
import { RetryLink } from "@/components/layout/retry-link";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ADMIN_PATH, ADMIN_USERS_PATH } from "@/lib/admin";
import { formatNumber } from "@/lib/format";
import { getOverview, requireAdmin } from "@/lib/server/admin-service";

import { pageIntros } from "../page-intros";

// Sabit başlık, 404 yanıtında bile sayfanın adını söylerdi.
export async function generateMetadata(): Promise<Metadata> {
  await requireAdmin();
  return { title: pageIntros.admin.title };
}

// Bu klasörde loading.tsx yoktur: yetkisi olmayan gerçek 404 alsın. Bekleme ekranı,
// yetki denetlendikten sonra Suspense ile gösterilir.
export default async function AdminPage() {
  await requireAdmin();
  return (
    <>
      <PageHeader
        {...pageIntros.admin}
        action={
          <Link href={ADMIN_USERS_PATH} className={buttonVariants()}>
            Kullanıcıları gör
          </Link>
        }
      />
      <Suspense fallback={<OverviewSkeleton />}>
        <Overview />
      </Suspense>
    </>
  );
}

const totalsClass = "grid gap-3 sm:grid-cols-3";

async function Overview() {
  const data = await getOverview();
  if (data === null) {
    return (
      <MessagePanel
        icon={CloudOff}
        title="Sayılar yüklenemedi"
        description="Bağlantı kesilmiş olabilir. Sayfayı yeniden dene."
        action={<RetryLink href={ADMIN_PATH} />}
      />
    );
  }
  return (
    <div className="grid gap-10">
      <dl className={totalsClass}>
        <Total label="Kullanıcı" value={data.users} />
        <Total label="Motosiklet" value={data.motorcycles} />
        <Total label="Analiz" value={data.analyses} />
      </dl>
      <section className="max-w-form grid gap-3">
        <h2 className="text-xl">Analizlerin durumu</h2>
        {data.analyses === 0 ? (
          <p className="flex items-center gap-2">
            <ChartNoAxesColumn aria-hidden className="text-primary size-5" />
            Henüz analiz yok. İlk analiz başlayınca dağılım burada görünür.
          </p>
        ) : (
          <dl>
            {data.analysesByStatus.map(({ status, count }) => (
              <div
                key={status}
                className="flex min-h-11 items-center justify-between gap-4 border-b py-2 last:border-b-0"
              >
                <dt>
                  <StatusBadge status={status} />
                </dt>
                <dd className="font-semibold tabular-nums">
                  {formatNumber(count)}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </section>
    </div>
  );
}

function Total({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-card flex items-baseline justify-between gap-4 rounded-lg p-4 sm:grid sm:gap-1 md:p-6">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-heading text-2xl font-bold tabular-nums">
        {formatNumber(value)}
      </dd>
    </div>
  );
}

function OverviewSkeleton() {
  return (
    <div role="status">
      <p className="sr-only">Sayılar yükleniyor…</p>
      <div className={totalsClass}>
        {["a", "b", "c"].map((key) => (
          <Skeleton key={key} className="h-16 sm:h-24" />
        ))}
      </div>
    </div>
  );
}
