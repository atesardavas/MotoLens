import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { MotorcycleForm } from "@/components/motorcycle/motorcycle-form";
import { MotorcycleLoadError } from "@/components/motorcycle/motorcycle-load-error";
import { getMotorcycleName } from "@/lib/motorcycle";
import { requireUser } from "@/lib/server/session";

import { updateMotorcycleAction } from "../../actions";
import { loadMotorcycle } from "../../load-motorcycle";

export const metadata: Metadata = { title: "Motosikleti düzenle" };

export default async function EditMotorcyclePage({
  params,
}: PageProps<"/motosikletler/[id]/duzenle">) {
  const { id } = await params;
  const detailPath = `/motosikletler/${encodeURIComponent(id)}`;
  const user = await requireUser(`${detailPath}/duzenle`);
  const motorcycle = await loadMotorcycle(user.id, id);
  if (!motorcycle) {
    return <MotorcycleLoadError retryHref={`${detailPath}/duzenle`} />;
  }

  return (
    <>
      <PageHeader
        title="Motosikleti düzenle"
        description={
          <p className="wrap-anywhere">{getMotorcycleName(motorcycle)}</p>
        }
      />
      <MotorcycleForm
        action={updateMotorcycleAction.bind(null, motorcycle.id)}
        label="Motosikleti düzenle"
        submitLabel="Değişiklikleri kaydet"
        cancelHref={detailPath}
        motorcycle={motorcycle}
      />
    </>
  );
}
