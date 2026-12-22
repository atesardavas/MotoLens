import type { Metadata } from "next";

import { NewPasswordField } from "@/components/auth/fields";
import { AuthLayout } from "@/components/layout/auth-layout";
import { ActionForm } from "@/components/ui/action-form";
import { requireEmailLinkUser } from "@/lib/server/session";

import { setNewPasswordAction } from "../actions";

export const metadata: Metadata = {
  title: "Yeni şifre",
  robots: { index: false, follow: false },
};

export default async function NewPasswordPage() {
  const user = await requireEmailLinkUser();

  return (
    <AuthLayout
      title="Yeni şifre belirle"
      description={`${user.email} hesabı için. Kaydedince diğer cihazlardaki oturumların kapanır.`}
    >
      <ActionForm
        action={setNewPasswordAction}
        label="Yeni şifre"
        submitLabel="Şifreyi kaydet"
        pendingLabel="Kaydediliyor…"
      >
        <NewPasswordField label="Yeni şifre" />
      </ActionForm>
    </AuthLayout>
  );
}
