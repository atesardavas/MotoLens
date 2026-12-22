import type { Metadata } from "next";

import { AuthLink } from "@/components/auth/auth-link";
import { EmailSent } from "@/components/auth/email-sent";
import { EmailField, NewPasswordField } from "@/components/auth/fields";
import { AuthLayout } from "@/components/layout/auth-layout";
import { ActionForm } from "@/components/ui/action-form";

import { signUpAction } from "../actions";

export const metadata: Metadata = { title: "Hesap oluştur" };

export default async function SignUpPage({
  searchParams,
}: PageProps<"/kayit">) {
  if ((await searchParams).durum === "gonderildi") {
    return (
      <EmailSent
        title="E-postanı kontrol et"
        description="Hesabını açmak için son bir adım kaldı."
        detail="Yazdığın adres uygunsa bir doğrulama bağlantısı gönderdik. Hesabın zaten varsa e-posta gelmez; giriş yapabilirsin."
        retry={{
          href: "/dogrulama-gonder",
          label: "Bağlantıyı yeniden gönder",
        }}
      />
    );
  }

  return (
    <AuthLayout
      key="form"
      title="Hesap oluştur"
      description="Hesap, motosikletlerini ve raporlarını saklamak için gerekir. Bunları başka kullanıcılar göremez."
    >
      <ActionForm
        action={signUpAction}
        label="Kayıt"
        submitLabel="Hesap oluştur"
        pendingLabel="Hesap oluşturuluyor…"
      >
        <EmailField hint="Doğrulama bağlantısı bu adrese gelir." />
        <NewPasswordField label="Şifre" />
      </ActionForm>
      <p>
        Hesabın var mı? <AuthLink href="/giris">Giriş yap</AuthLink>
      </p>
    </AuthLayout>
  );
}
