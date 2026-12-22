import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { MotorcycleForm } from "@/components/motorcycle/motorcycle-form";
import { requireUser } from "@/lib/server/session";

import { createMotorcycleAction } from "../actions";

export const metadata: Metadata = { title: "Motosiklet ekle" };

export default async function NewMotorcyclePage() {
  await requireUser("/motosikletler/yeni");

  return (
    <>
      <PageHeader
        title="Motosiklet ekle"
        description="Bilgileri ilandan bakarak yaz. Bilmediklerini boş bırakabilirsin."
      />
      <MotorcycleForm
        action={createMotorcycleAction}
        label="Motosiklet ekle"
        submitLabel="Kaydet"
        cancelHref="/motosikletler"
      />
    </>
  );
}
