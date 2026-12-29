import { CloudOff } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { MessagePanel } from "@/components/layout/message-panel";
import { PageHeader } from "@/components/layout/page-header";
import { ActionForm } from "@/components/ui/action-form";
import { buttonVariants } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { ADMIN_PATH } from "@/lib/admin";
import { DISPLAY_NAME_MAX_LENGTH } from "@/lib/auth/schemas";
import { isAdmin } from "@/lib/server/admin-service";
import { getProfile } from "@/lib/server/profile-service";
import { requireUser } from "@/lib/server/session";

import { accountDeletionIntro, pageIntros } from "../page-intros";
import { deleteAccountAction, updateProfileAction } from "./actions";

export const metadata: Metadata = { title: pageIntros.profile.title };

export default async function ProfilePage() {
  const user = await requireUser("/profil");
  const [{ data: profile }, canManage] = await Promise.all([
    getProfile(user.id),
    isAdmin(user.id),
  ]);

  return (
    <>
      <PageHeader
        {...pageIntros.profile}
        action={
          canManage ? (
            <Link
              href={ADMIN_PATH}
              className={buttonVariants({ variant: "secondary" })}
            >
              Yönetim paneli
            </Link>
          ) : null
        }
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
            <h2 className="text-xl">{accountDeletionIntro.title}</h2>
            <p className="max-w-prose">{accountDeletionIntro.description}</p>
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
