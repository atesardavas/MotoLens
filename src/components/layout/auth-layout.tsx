import type { ReactNode } from "react";

import { Card } from "@/components/ui/card";

import { PageTitle } from "./page-title";

type AuthLayoutProps = {
  title: string;
  description: string;
  /** Sayfaya gelme nedeni: oturum bitti, bağlantı geçersiz vb. */
  notice?: ReactNode;
  children: ReactNode;
};

/** Hesap sayfalarının ortak düzeni: ortada başlık ve tek kart. */
export function AuthLayout({
  title,
  description,
  notice,
  children,
}: AuthLayoutProps) {
  return (
    <div className="max-w-form mx-auto grid gap-6 px-4 py-8 md:px-0 md:py-14">
      <div className="grid gap-3">
        <PageTitle>{title}</PageTitle>
        <p className="wrap-anywhere">{description}</p>
      </div>
      {notice}
      <Card className="grid gap-4">{children}</Card>
    </div>
  );
}
