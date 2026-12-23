import { Bike, CloudOff } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { MotorcycleOptions } from "@/components/analysis/motorcycle-options";
import { PhotoTips } from "@/components/analysis/photo-tips";
import { MessagePanel } from "@/components/layout/message-panel";
import { PageHeader } from "@/components/layout/page-header";
import { RetryLink } from "@/components/layout/retry-link";
import { Pagination } from "@/components/layout/pagination";
import { ActionForm } from "@/components/ui/action-form";
import { buttonVariants } from "@/components/ui/button";
import { parsePageNumber } from "@/lib/page-number";
import {
  getMotorcycle,
  listMotorcycles,
} from "@/lib/server/motorcycle-service";
import { requireUser } from "@/lib/server/session";

import { openDraftAction } from "../actions";

export const metadata: Metadata = { title: "Yeni analiz" };

export default async function NewAnalysisPage({
  searchParams,
}: PageProps<"/analizler/yeni">) {
  const { motosiklet, sayfa } = await searchParams;
  const page = parsePageNumber(sayfa);
  // Kayıt ayrıntısından gelindiyse o motosiklet seçili açılır. Giriş gerekirse seçim kaybolmaz.
  const selectedId = typeof motosiklet === "string" ? motosiklet : undefined;
  const user = await requireUser(
    selectedId
      ? `/analizler/yeni?${new URLSearchParams({ motosiklet: selectedId })}`
      : "/analizler/yeni",
  );
  const [{ data }, { data: selected }] = await Promise.all([
    listMotorcycles(user.id, page),
    selectedId ? getMotorcycle(user.id, selectedId) : { data: null },
  ]);
  if (page > 1 && data?.items.length === 0) redirect("/analizler/yeni");
  // Seçili kayıt bu sayfada değilse başa eklenir.
  const items = data?.items ?? [];
  const motorcycles =
    selected && !items.some(({ id }) => id === selected.id)
      ? [selected, ...items]
      : items;

  return (
    <>
      <PageHeader
        title="Yeni analiz"
        description="Önce motosikleti seç. Sonraki adımda fotoğraflarını eklersin."
      />
      <div className="grid gap-10 md:grid-cols-12">
        <div className="md:col-span-7">
          {data === null ? (
            <MessagePanel
              icon={CloudOff}
              title="Motosikletlerin yüklenemedi"
              description="Bağlantı kesilmiş olabilir. Kayıtların silinmedi; sayfayı yeniden dene."
              action={<RetryLink href="/analizler/yeni" />}
            />
          ) : motorcycles.length === 0 ? (
            <MessagePanel
              icon={Bike}
              title="Kayıtlı motosikletin yok"
              description="Analiz bir motosiklet kaydına bağlanır. Önce marka, model ve yılını eklemen gerekir."
              action={
                <Link href="/motosikletler/yeni" className={buttonVariants()}>
                  Motosiklet ekle
                </Link>
              }
            />
          ) : (
            <>
              <ActionForm
                action={openDraftAction}
                label="Motosiklet seçimi"
                submitLabel="Devam et"
                pendingLabel="Hazırlanıyor…"
              >
                <MotorcycleOptions
                  motorcycles={motorcycles}
                  selectedId={selected?.id}
                />
              </ActionForm>
              <Pagination
                path="/analizler/yeni"
                page={page}
                hasNext={data.hasNext}
              />
              <Link
                href="/motosikletler/yeni"
                className="text-primary mt-4 inline-flex min-h-11 items-center underline underline-offset-4"
              >
                Başka bir motosiklet ekle
              </Link>
            </>
          )}
        </div>

        <div className="md:col-span-5">
          <PhotoTips />
        </div>
      </div>
    </>
  );
}
