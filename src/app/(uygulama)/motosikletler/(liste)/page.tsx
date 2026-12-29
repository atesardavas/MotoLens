import { Bike, CircleCheck, CloudOff } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { FirstSteps } from "@/components/layout/first-steps";
import { MessagePanel } from "@/components/layout/message-panel";
import { PageHeader } from "@/components/layout/page-header";
import { RetryLink } from "@/components/layout/retry-link";
import { Pagination } from "@/components/layout/pagination";
import { MotorcycleList } from "@/components/motorcycle/motorcycle-list";
import { Alert } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import { parsePageNumber } from "@/lib/page-number";
import { listMotorcycles } from "@/lib/server/motorcycle-service";
import { requireUser } from "@/lib/server/session";

import { pageIntros } from "../../page-intros";

export const metadata: Metadata = { title: pageIntros.motorcycles.title };

export default async function MotorcyclesPage({
  searchParams,
}: PageProps<"/motosikletler">) {
  const user = await requireUser("/motosikletler");
  const { sayfa, bildirim } = await searchParams;
  const page = parsePageNumber(sayfa);
  const { data } = await listMotorcycles(user.id, page);
  const isEmpty = data?.items.length === 0;
  // Son sayfadaki tek kayıt silinmiş olabilir.
  if (isEmpty && page > 1) redirect("/motosikletler");

  return (
    <>
      <PageHeader
        {...pageIntros.motorcycles}
        // Boş ve hata durumunda eylem panelin içindedir; tek birincil buton kalır.
        action={
          data && !isEmpty ? (
            <Link href="/motosikletler/yeni" className={buttonVariants()}>
              Motosiklet ekle
            </Link>
          ) : null
        }
      />
      {bildirim === "silindi" ? (
        <div className="mb-6">
          <Alert
            tone="success"
            icon={<CircleCheck className="size-5" />}
            title="Motosiklet silindi"
          />
        </div>
      ) : null}
      {data === null ? (
        <MessagePanel
          icon={CloudOff}
          title="Motosikletlerin yüklenemedi"
          description="Bağlantı kesilmiş olabilir. Kayıtların silinmedi; sayfayı yeniden dene."
          action={<RetryLink href="/motosikletler" />}
        />
      ) : isEmpty ? (
        <div className="grid gap-3">
          <MessagePanel
            icon={Bike}
            isEmptyState
            title="Henüz motosikletin yok"
            description="Marka, model ve yıl yeterli. Kilometreyi, fiyatı ve notlarını sonra da ekleyebilirsin."
            action={
              <Link href="/motosikletler/yeni" className={buttonVariants()}>
                İlk motosikletini ekle
              </Link>
            }
          />
          <FirstSteps />
        </div>
      ) : (
        <>
          <MotorcycleList items={data.items} />
          <Pagination
            path="/motosikletler"
            page={page}
            hasNext={data.hasNext}
          />
        </>
      )}
    </>
  );
}
