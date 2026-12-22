import type { Metadata } from "next";

import { AuthLink } from "@/components/auth/auth-link";
import {
  AuthNotice,
  pickNotice,
  type Notice,
} from "@/components/auth/auth-notice";
import { EmailField } from "@/components/auth/fields";
import { AuthLayout } from "@/components/layout/auth-layout";
import { ActionForm } from "@/components/ui/action-form";
import { Field } from "@/components/ui/field";
import { safeNextPath } from "@/lib/auth/routes";

import { signInAction } from "../actions";

export const metadata: Metadata = { title: "Giriş yap" };

const notices = new Map<string, Notice>([
  [
    "oturum-bitti",
    {
      tone: "info",
      title: "Oturumun kapandı",
      description:
        "Süresi dolmuş veya başka yerde kapatılmış olabilir. Giriş yapınca kaldığın sayfaya dönersin.",
    },
  ],
  [
    "ulasilamadi",
    {
      tone: "warning",
      title: "Hesabına ulaşılamadı",
      description:
        "Sunucu yanıt vermedi. Oturumun açık kalmış olabilir; biraz sonra sayfayı yenile.",
    },
  ],
  [
    "cikis",
    {
      tone: "success",
      title: "Çıkış yapıldı",
      description: "Bu cihazdaki oturumun kapandı.",
    },
  ],
]);

export default async function LoginPage({ searchParams }: PageProps<"/giris">) {
  const { next, durum } = await searchParams;

  return (
    <AuthLayout
      title="Giriş yap"
      description="Kayıtlı motosikletlerini ve raporlarını yalnızca sen görürsün."
      notice={<AuthNotice notice={pickNotice(durum, notices)} />}
    >
      <ActionForm
        action={signInAction}
        label="Giriş"
        submitLabel="Giriş yap"
        pendingLabel="Giriş yapılıyor…"
      >
        <input type="hidden" name="next" value={safeNextPath(next)} />
        <EmailField />
        <Field
          label="Şifre"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          messages={{ valueMissing: "Şifreni yaz." }}
        />
      </ActionForm>
      <div className="grid justify-items-start">
        <AuthLink href="/sifremi-unuttum">Şifremi unuttum</AuthLink>
        <AuthLink href="/dogrulama-gonder">
          Yeni doğrulama bağlantısı iste
        </AuthLink>
        <p>
          Hesabın yok mu? <AuthLink href="/kayit">Hesap oluştur</AuthLink>
        </p>
      </div>
    </AuthLayout>
  );
}
