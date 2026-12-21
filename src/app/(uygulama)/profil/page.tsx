import { CloudOff } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { MessagePanel } from "@/components/layout/message-panel";
import { PageHeader } from "@/components/layout/page-header";
import { buttonVariants } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { PrototypeBar } from "@/mocks/prototype-bar";
import { PrototypeForm } from "@/mocks/prototype-form";
import { parseScreenState } from "@/mocks/screen-state";

export const metadata: Metadata = { title: "Profil" };

const STATES = [
  "dolu",
  "bos",
  "yukleniyor",
  "hata",
  "basarili",
  "devre-disi",
] as const;

export default async function ProfilePage({
  searchParams,
}: PageProps<"/profil">) {
  const state = parseScreenState((await searchParams).durum, STATES);

  return (
    <>
      <PrototypeBar path="/profil" states={STATES} current={state} />
      <PageHeader
        title="Profil"
        description="Bu bilgileri yalnızca sen görürsün."
      />
      {state === "yukleniyor" ? (
        <div role="status" className="max-w-form grid gap-4">
          <p className="sr-only">Profil yükleniyor…</p>
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-11" />
          <Skeleton className="h-11" />
        </div>
      ) : null}
      {state === "hata" ? (
        <MessagePanel
          icon={CloudOff}
          title="Profilin yüklenemedi"
          description="Bağlantı kesilmiş olabilir. Bilgilerin silinmedi; sayfayı yeniden dene."
          action={
            <Link href="/profil" className={buttonVariants()}>
              Tekrar dene
            </Link>
          }
        />
      ) : null}
      {state === "yukleniyor" || state === "hata" ? null : (
        <div className="grid gap-10 md:grid-cols-2 md:gap-12">
          <section className="max-w-form grid content-start gap-2">
            <h2 className="text-xl">Bilgilerin</h2>
            <PrototypeForm
              key={state}
              label="Profil"
              submitLabel="Profili kaydet"
              pendingLabel="Kaydediliyor…"
              initialStatus={
                state === "basarili"
                  ? "success"
                  : state === "devre-disi"
                    ? "pending"
                    : "idle"
              }
              success={{
                title: "Profil kaydedildi",
                description: "Yeni bilgilerin kullanılmaya başlandı.",
              }}
            >
              <Field
                label="Görünen ad"
                name="displayName"
                maxLength={60}
                autoComplete="name"
                defaultValue={state === "bos" ? "" : "Örnek Kullanıcı"}
                hint="Boş bırakırsan ad gösterilmez."
                messages={{}}
              />
            </PrototypeForm>
          </section>

          <section className="grid content-start justify-items-start gap-3">
            <h2 className="text-xl">Hesabı sil</h2>
            <p className="max-w-prose">
              Hesabınla birlikte motosiklet kayıtların, raporların ve
              fotoğrafların kalıcı olarak silinir.
            </p>
            <ConfirmDialog
              triggerLabel="Hesabı sil"
              title="Hesabını silmek istiyor musun?"
              confirmLabel="Hesabımı kalıcı olarak sil"
            >
              <p>
                Motosiklet kayıtların, raporların ve fotoğrafların silinir. Bu
                işlem geri alınamaz.
              </p>
              <p className="text-muted-foreground text-sm">
                Prototip: silme henüz çalışmıyor, bu yüzden düğme kapalı.
              </p>
            </ConfirmDialog>
          </section>
        </div>
      )}
    </>
  );
}
