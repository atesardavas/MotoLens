import { CloudOff } from "lucide-react";
import type { Metadata } from "next";

import { MessagePanel } from "@/components/layout/message-panel";
import { PageHeader } from "@/components/layout/page-header";
import { ActionForm } from "@/components/ui/action-form";
import { buttonVariants } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { DISPLAY_NAME_MAX_LENGTH } from "@/lib/auth/schemas";
import { getProfile } from "@/lib/server/profile-service";
import { requireUser } from "@/lib/server/session";

import { deleteAccountAction, updateProfileAction } from "./actions";

export const metadata: Metadata = { title: "Profil" };

export default async function ProfilePage() {
  const user = await requireUser("/profil");
  const { data: profile } = await getProfile(user.id);

  return (
    <>
      <PageHeader
        title="Profil"
        description="Bu bilgileri yalnızca sen görürsün."
      />
      {profile ? (
        <div className="grid gap-10 md:grid-cols-2 md:gap-12">
          <section className="max-w-form grid content-start gap-4">
            <h2 className="text-xl">Bilgilerin</h2>
            <dl>
              <dt className="font-semibold">E-posta</dt>
              <dd className="wrap-anywhere">{user.email}</dd>
            </dl>
            <ActionForm
              action={updateProfileAction}
              label="Profil"
              submitLabel="Profili kaydet"
              pendingLabel="Kaydediliyor…"
            >
              <Field
                label="Görünen ad"
                name="displayName"
                maxLength={DISPLAY_NAME_MAX_LENGTH}
                autoComplete="name"
                defaultValue={profile.displayName ?? ""}
                hint="Boş bırakırsan ad gösterilmez."
                messages={{}}
              />
            </ActionForm>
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
              pendingLabel="Siliniyor…"
              onConfirm={deleteAccountAction}
            >
              <p>
                Motosiklet kayıtların, raporların ve fotoğrafların silinir. Bu
                işlem geri alınamaz.
              </p>
              <Field
                label="Şifren"
                name="password"
                type="password"
                required
                autoComplete="current-password"
                hint="Hesabın sana ait olduğunu doğrulamak için."
                messages={{ valueMissing: "Şifreni yaz." }}
              />
            </ConfirmDialog>
          </section>
        </div>
      ) : (
        <MessagePanel
          icon={CloudOff}
          title="Profilin yüklenemedi"
          description="Bağlantı kesilmiş olabilir. Bilgilerin silinmedi; sayfayı yeniden dene."
          action={
            // <a>: Link aynı sayfaya gidişte eski sonucu gösterebilir.
            <a href="/profil" className={buttonVariants()}>
              Tekrar dene
            </a>
          }
        />
      )}
    </>
  );
}
