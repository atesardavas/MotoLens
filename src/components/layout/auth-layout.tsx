import type { ReactNode } from "react";

import { MotorcycleArrival } from "./motorcycle-drawing";
import { PageTitle } from "./page-title";

type AuthLayoutProps = {
  title: string;
  description: string;
  /** Sayfaya gelme nedeni: oturum bitti, bağlantı geçersiz vb. */
  notice?: ReactNode;
  children: ReactNode;
};

/** Hesap sayfalarının ortak düzeni: koyu sahne ve form. Geniş ekranda yan yanadır. */
export function AuthLayout({
  title,
  description,
  notice,
  children,
}: AuthLayoutProps) {
  return (
    <div className="grid lg:min-h-160 lg:grid-cols-2">
      <div className="surface-hero grid content-between gap-4 pt-4 lg:pt-16">
        <div className="max-w-form mx-auto grid w-full gap-2 px-4 md:px-0">
          <PageTitle>{title}</PageTitle>
          <p className="wrap-anywhere">{description}</p>
        </div>
        <MotorcycleArrival className="mx-auto w-full max-w-md lg:max-w-none" />
      </div>
      <div className="max-w-form mx-auto grid w-full content-start gap-6 px-4 py-6 md:px-0 md:py-10 lg:py-16">
        {notice}
        {children}
      </div>
    </div>
  );
}
