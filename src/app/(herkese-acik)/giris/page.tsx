import type { Metadata } from "next";
import Link from "next/link";

import { AuthLayout } from "@/components/layout/auth-layout";
import { Field } from "@/components/ui/field";
import { PrototypeBar } from "@/mocks/prototype-bar";
import { PrototypeForm } from "@/mocks/prototype-form";
import { parseScreenState } from "@/mocks/screen-state";

export const metadata: Metadata = { title: "Giriş yap" };

const STATES = ["bos", "yukleniyor", "hata", "basarili", "devre-disi"] as const;

const statusByState = {
  bos: "idle",
  yukleniyor: "pending",
  hata: "error",
  basarili: "success",
  "devre-disi": "idle",
} as const;

export default async function LoginPage({ searchParams }: PageProps<"/giris">) {
  const state = parseScreenState((await searchParams).durum, STATES);

  return (
    <AuthLayout
      title="Giriş yap"
      description="Kayıtlı motosikletlerini ve raporlarını yalnızca sen görürsün."
      bar={
        <PrototypeBar
          path="/giris"
          states={STATES}
          current={state}
          note="Giriş henüz çalışmıyor. Gerçek şifreni yazma; yazdıkların hiçbir yere gönderilmez."
        />
      }
    >
      <PrototypeForm
        key={state}
        label="Giriş"
        submitLabel="Giriş yap"
        pendingLabel="Giriş yapılıyor…"
        initialStatus={statusByState[state]}
        redirectTo="/panel"
        error={{
          title: "Giriş yapılamadı",
          description: "E-posta veya şifre hatalı. Kontrol edip yeniden dene.",
        }}
        success={{
          title: "Giriş yapıldı",
          description: "Panel açılıyor.",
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
          autoComplete="current-password"
          messages={{ valueMissing: "Şifreni yaz." }}
        />
      </PrototypeForm>
      <p>
        Hesabın yok mu?{" "}
        <Link
          href="/kayit"
          className="text-primary inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
        >
          Hesap oluştur
        </Link>
      </p>
    </AuthLayout>
  );
}
