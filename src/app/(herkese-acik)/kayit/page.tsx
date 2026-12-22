import { MailCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { AuthLayout } from "@/components/layout/auth-layout";
import { MessagePanel } from "@/components/layout/message-panel";
import { Field } from "@/components/ui/field";
import { PrototypeBar } from "@/mocks/prototype-bar";
import { PrototypeForm } from "@/mocks/prototype-form";
import { parseScreenState } from "@/mocks/screen-state";

export const metadata: Metadata = { title: "Hesap oluştur" };

const STATES = ["bos", "yukleniyor", "hata", "basarili", "devre-disi"] as const;

// Açık karar: en az şifre uzunluğu FAZ-04'te kesinleşir (docs/UI_UX_NOTES.md).
const MIN_PASSWORD_LENGTH = 8;

const statusByState = {
  bos: "idle",
  yukleniyor: "pending",
  hata: "error",
  basarili: "success",
  "devre-disi": "idle",
} as const;

export default async function SignUpPage({
  searchParams,
}: PageProps<"/kayit">) {
  const state = parseScreenState((await searchParams).durum, STATES);
  const bar = (
    <PrototypeBar
      path="/kayit"
      states={STATES}
      current={state}
      note="Kayıt henüz çalışmıyor. Gerçek şifreni yazma; yazdıkların hiçbir yere gönderilmez."
    />
  );

  if (state === "basarili") {
    return (
      <AuthLayout
        key="sent"
        title="E-postanı kontrol et"
        description="Hesabını açmak için son bir adım kaldı."
        bar={bar}
      >
        <MessagePanel
          icon={MailCheck}
          title="Bağlantıyı aç"
          description="Yazdığın adres uygunsa bir doğrulama bağlantısı gönderdik. Birkaç dakika içinde gelmezse gereksiz (spam) klasörüne bak."
          action={
            <Link
              href="/giris"
              className="text-primary inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
            >
              Giriş sayfasına git
            </Link>
          }
        />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      key="form"
      title="Hesap oluştur"
      description="Hesap, motosikletlerini ve raporlarını saklamak için gerekir. Bunları başka kullanıcılar göremez."
      bar={bar}
    >
      <PrototypeForm
        key={state}
        label="Kayıt"
        submitLabel="Hesap oluştur"
        pendingLabel="Hesap oluşturuluyor…"
        initialStatus={statusByState[state]}
        redirectTo="/kayit?durum=basarili"
        error={{
          title: "Hesap oluşturulamadı",
          description:
            "Bağlantı kesilmiş olabilir. Bilgilerin duruyor; yeniden dene.",
        }}
        disabledReason={
          state === "devre-disi"
            ? "Çok fazla deneme yapıldı. Güvenlik için bir süre bekleyip yeniden dene."
            : undefined
        }
      >
        <Field
          label="E-posta"
          name="email"
          type="email"
          required
          autoComplete="email"
          hint="Doğrulama bağlantısı bu adrese gelir."
          messages={{
            valueMissing: "E-posta adresini yaz.",
            typeMismatch: "Adres eksik. Örnek: ad@ornek.com",
          }}
        />
        <Field
          label="Şifre"
          name="password"
          type="password"
          required
          minLength={MIN_PASSWORD_LENGTH}
          autoComplete="new-password"
          hint={`En az ${MIN_PASSWORD_LENGTH} karakter.`}
          messages={{
            valueMissing: "Bir şifre yaz.",
            tooShort: `Şifre kısa. En az ${MIN_PASSWORD_LENGTH} karakter yaz.`,
          }}
        />
      </PrototypeForm>
      <p>
        Hesabın var mı?{" "}
        <Link
          href="/giris"
          className="text-primary inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
        >
          Giriş yap
        </Link>
      </p>
    </AuthLayout>
  );
}
