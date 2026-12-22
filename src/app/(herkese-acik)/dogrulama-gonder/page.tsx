import type { Metadata } from "next";

import { AuthLink } from "@/components/auth/auth-link";
import {
  AuthNotice,
  pickNotice,
  type Notice,
} from "@/components/auth/auth-notice";
import { EmailSent } from "@/components/auth/email-sent";
import { EmailField } from "@/components/auth/fields";
import { AuthLayout } from "@/components/layout/auth-layout";
import { ActionForm } from "@/components/ui/action-form";

import { resendConfirmationAction } from "../actions";

export const metadata: Metadata = { title: "Yeni doğrulama bağlantısı" };

const notices = new Map<string, Notice>([
  [
    "gecersiz",
    {
      tone: "warning",
      title: "Bağlantı geçersiz",
      description:
        "Süresi dolmuş veya daha önce kullanılmış olabilir. Hesabını zaten doğruladıysan giriş yapabilirsin.",
    },
  ],
  [
    "ulasilamadi",
    {
      tone: "warning",
      title: "Bağlantı kontrol edilemedi",
      description:
        "Sunucuya ulaşılamadı veya çok fazla deneme yapıldı. Biraz sonra e-postadaki bağlantıya yeniden bas.",
    },
  ],
]);

export default async function ResendConfirmationPage({
  searchParams,
}: PageProps<"/dogrulama-gonder">) {
  const { durum } = await searchParams;
  if (durum === "gonderildi") {
    return (
      <EmailSent
        title="E-postanı kontrol et"
        description="Hesabını açmak için son bir adım kaldı."
        detail="Bu adresle doğrulanmayı bekleyen bir hesap varsa yeni bir bağlantı gönderdik."
        retry={{ href: "/dogrulama-gonder", label: "Yeniden gönder" }}
      />
    );
  }

  return (
    <AuthLayout
      key="form"
      title="Yeni doğrulama bağlantısı"
      description="Giriş yapabilmek için e-postanı bir kez doğrulaman gerekir."
      notice={<AuthNotice notice={pickNotice(durum, notices)} />}
    >
      <ActionForm
        action={resendConfirmationAction}
        label="Doğrulama bağlantısı"
        submitLabel="Bağlantı gönder"
        pendingLabel="Gönderiliyor…"
      >
        <EmailField />
      </ActionForm>
      <p>
        Hesabını doğruladın mı? <AuthLink href="/giris">Giriş yap</AuthLink>
      </p>
    </AuthLayout>
  );
}
