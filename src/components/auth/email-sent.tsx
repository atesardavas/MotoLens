import { MailCheck } from "lucide-react";

import { AuthLayout } from "@/components/layout/auth-layout";

import { AuthLink } from "./auth-link";

type EmailSentProps = {
  title: string;
  description: string;
  /** Adresin kayıtlı olup olmadığını söylemeyen metin (T-11) */
  detail: string;
  retry: { href: string; label: string };
};

export function EmailSent({
  title,
  description,
  detail,
  retry,
}: EmailSentProps) {
  return (
    // key: form ekranından gelince başlık yenilenir ve focus oraya taşınır.
    <AuthLayout key="gonderildi" title={title} description={description}>
      <div className="grid justify-items-start gap-3">
        <MailCheck aria-hidden className="text-primary size-6" />
        <h2 className="text-xl">E-postadaki bağlantıya bas</h2>
        <p>{detail}</p>
        <p>
          Bağlantı 1 saat geçerlidir. Birkaç dakika içinde gelmezse gereksiz
          (spam) klasörüne bak.
        </p>
      </div>
      <div className="grid justify-items-start">
        <AuthLink href={retry.href}>{retry.label}</AuthLink>
        <AuthLink href="/giris">Giriş sayfasına git</AuthLink>
      </div>
    </AuthLayout>
  );
}
