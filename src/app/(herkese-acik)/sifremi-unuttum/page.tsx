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

import { requestPasswordResetAction } from "../actions";

export const metadata: Metadata = { title: "Şifremi unuttum" };

const notices = new Map<string, Notice>([
  [
    "gecersiz",
    {
      tone: "warning",
      title: "Bağlantı geçersiz",
      description:
        "Süresi dolmuş veya daha önce kullanılmış olabilir. E-postanı yaz, yenisini gönderelim.",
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

export default async function ForgotPasswordPage({
  searchParams,
}: PageProps<"/sifremi-unuttum">) {
  const { durum } = await searchParams;
  if (durum === "gonderildi") {
    return (
      <EmailSent
        title="E-postanı kontrol et"
        description="Yeni şifreni e-postadaki bağlantıyla belirlersin."
        detail="Bu adres kayıtlıysa bir bağlantı gönderdik."
        retry={{ href: "/sifremi-unuttum", label: "Yeniden iste" }}
      />
    );
  }

  return (
    <AuthLayout
      key="form"
      title="Şifremi unuttum"
      description="E-postanı yaz. Yeni şifre belirleyebileceğin bir bağlantı gönderelim."
      notice={<AuthNotice notice={pickNotice(durum, notices)} />}
    >
      <ActionForm
        action={requestPasswordResetAction}
        label="Şifre sıfırlama"
        submitLabel="Bağlantı gönder"
        pendingLabel="Gönderiliyor…"
      >
        <EmailField />
      </ActionForm>
      <p>
        Şifreni hatırladın mı? <AuthLink href="/giris">Giriş yap</AuthLink>
      </p>
    </AuthLayout>
  );
}
