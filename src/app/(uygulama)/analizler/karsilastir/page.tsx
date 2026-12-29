import { ClipboardList, CloudOff, FileX } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { ComparisonOptions } from "@/components/analysis/comparison-options";
import { ComparisonTable } from "@/components/analysis/comparison-table";
import { MessagePanel } from "@/components/layout/message-panel";
import { PageHeader } from "@/components/layout/page-header";
import { Pagination } from "@/components/layout/pagination";
import { RetryLink } from "@/components/layout/retry-link";
import { buttonVariants } from "@/components/ui/button";
import { COMPARISON_PATH } from "@/lib/comparison";
import { getMotorcycleName } from "@/lib/motorcycle";
import { parsePageNumber } from "@/lib/page-number";
import {
  getSelectedAnalyses,
  listCandidates,
  type SelectedAnalysis,
} from "@/lib/server/comparison-service";
import { requireUser } from "@/lib/server/session";

export const metadata: Metadata = { title: "Karşılaştır" };

const TITLE = "Motosikletleri karşılaştır";
const readId = (value: string | string[] | undefined) =>
  typeof value === "string" && value ? value : undefined;

// Bu klasörde loading.tsx yoktur: kayıt bulunamazsa gerçek 404 dönebilsin.
/** Üç adım, tek adres: birinciyi seç, ikinciyi seç (?ilk), karşılaştır (?ilk&ikinci). */
export default async function ComparisonPage({
  searchParams,
}: PageProps<"/analizler/karsilastir">) {
  const params = await searchParams;
  const firstId = readId(params.ilk);
  const secondId = firstId ? readId(params.ikinci) : undefined;
  const query: Record<string, string> = {
    ...(firstId ? { ilk: firstId } : {}),
    ...(secondId ? { ikinci: secondId } : {}),
  };
  const path = firstId
    ? `${COMPARISON_PATH}?${new URLSearchParams(query)}`
    : COMPARISON_PATH;
  const user = await requireUser(path);

  if (firstId && secondId) {
    return (
      <Comparison ownerId={user.id} ids={[firstId, secondId]} path={path} />
    );
  }
  return (
    <Selection
      ownerId={user.id}
      firstId={firstId}
      page={parsePageNumber(params.sayfa)}
      path={path}
    />
  );
}

type ComparisonProps = {
  ownerId: string;
  ids: [string, string];
  path: string;
};

async function Comparison({ ownerId, ids, path }: ComparisonProps) {
  // Aynı analiz iki kez yazılmışsa ikinci seçime dönülür.
  const secondStep = `${COMPARISON_PATH}?${new URLSearchParams({ ilk: ids[0] })}`;
  if (ids[0].toLowerCase() === ids[1].toLowerCase()) redirect(secondStep);

  const { data, error } = await getSelectedAnalyses(ownerId, ids);
  // Olmayan ve başkasına ait kayıt aynı 404'ü verir.
  if (error === "not_found" || error === "forbidden") notFound();
  if (error) return <LoadError path={path} />;
  const [first, second] = data;
  if (first.motorcycle.id === second.motorcycle.id) redirect(secondStep);
  if (!first.compared || !second.compared) {
    return <NotComparable selected={first.compared ? second : first} />;
  }
  return (
    <>
      <PageHeader
        key="karsilastirma"
        title="Karşılaştırma"
        description="İki motosiklet aynı başlıklar altında. Puan veya kazanan yoktur."
        action={
          <Link href={COMPARISON_PATH} className={buttonVariants()}>
            Yeni karşılaştırma
          </Link>
        }
      />
      <ComparisonTable pair={[first.compared, second.compared]} />
    </>
  );
}

type SelectionProps = {
  ownerId: string;
  firstId?: string;
  page: number;
  path: string;
};

async function Selection({ ownerId, firstId, page, path }: SelectionProps) {
  const [{ data }, selected] = await Promise.all([
    listCandidates(ownerId, page),
    firstId ? getSelectedAnalyses(ownerId, [firstId]) : null,
  ]);
  if (selected?.error === "not_found" || selected?.error === "forbidden") {
    notFound();
  }
  if (data === null || selected?.error) return <LoadError path={path} />;
  if (page > 1 && data.items.length === 0) redirect(path);

  const first = selected?.data[0];
  if (first && !first.compared) return <NotComparable selected={first} />;
  // Birinci motosiklet de bu listededir; tek satır varsa ikinci seçenek yoktur.
  if (page === 1 && !data.hasNext && data.items.length < 2) {
    return (
      <>
        <PageHeader title={TITLE} />
        <MessagePanel
          icon={ClipboardList}
          isEmptyState
          title="Karşılaştırmak için iki rapor gerekir"
          description={
            data.items.length === 0
              ? "Henüz raporu hazır motosikletin yok. İki ayrı motosikleti analiz edince burada yan yana görürsün."
              : `Şimdilik yalnızca ${data.items[0].motorcycleName} için rapor var. Başka bir motosikleti de analiz edince burada yan yana görürsün.`
          }
          action={
            <Link href="/analizler/yeni" className={buttonVariants()}>
              Yeni analiz başlat
            </Link>
          }
        />
      </>
    );
  }
  return (
    <>
      <PageHeader
        // Adım değişince başlık yenilenir ve focus ona geçer.
        key={first?.id ?? "birinci"}
        title={first ? "İkinci motosikleti seç" : TITLE}
        description={
          first ? (
            <p className="wrap-anywhere">
              {getMotorcycleName(first.motorcycle)} hangisiyle karşılaştırılsın?
            </p>
          ) : (
            "Önce birinci motosikleti seç. Yalnızca raporu hazır olanlar listelenir."
          )
        }
      />
      <ComparisonOptions
        items={data.items}
        first={first && { id: first.id, motorcycleId: first.motorcycle.id }}
      />
      <Pagination
        path={COMPARISON_PATH}
        page={page}
        hasNext={data.hasNext}
        query={first ? { ilk: first.id } : undefined}
      />
      {first ? (
        <Link
          href={COMPARISON_PATH}
          className="text-primary mt-4 inline-flex min-h-11 items-center underline underline-offset-4"
        >
          Birinci motosikleti değiştir
        </Link>
      ) : null}
    </>
  );
}

function LoadError({ path }: { path: string }) {
  return (
    <>
      <PageHeader title={TITLE} />
      <MessagePanel
        icon={CloudOff}
        title="Raporların yüklenemedi"
        description="Bağlantı kesilmiş olabilir. Kayıtların silinmedi; sayfayı yeniden dene."
        action={<RetryLink href={path} />}
      />
    </>
  );
}

function NotComparable({ selected }: { selected: SelectedAnalysis }) {
  return (
    <>
      <PageHeader title={TITLE} />
      <MessagePanel
        icon={FileX}
        title="Bu analiz karşılaştırılamıyor"
        description={`${getMotorcycleName(selected.motorcycle)} analizi tamamlanmamış veya raporu bozuk. Eksik bilgiyle karşılaştırma yapmamak için açmadık. Başka bir motosiklet seç.`}
        action={
          <Link href={COMPARISON_PATH} className={buttonVariants()}>
            Yeniden seç
          </Link>
        }
      />
    </>
  );
}
