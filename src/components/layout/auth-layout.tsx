import type { ReactNode } from "react";

import { PageTitle } from "./page-title";

type AuthLayoutProps = {
  title: string;
  description: string;
  bar: ReactNode;
  children: ReactNode;
};

/** Mobilde tek sütun; 768 px'ten itibaren solda açıklama, sağda form. */
export function AuthLayout({
  title,
  description,
  bar,
  children,
}: AuthLayoutProps) {
  return (
    <div className="max-w-page mx-auto px-4 pt-4 pb-10 md:px-6 md:pt-6 md:pb-16">
      {bar}
      <div className="grid gap-6 md:grid-cols-2 md:gap-12 md:pt-6">
        <div className="grid content-start gap-3">
          <PageTitle>{title}</PageTitle>
          <p className="max-w-prose text-lg">{description}</p>
        </div>
        <div className="max-w-form grid w-full content-start gap-4">
          {children}
        </div>
      </div>
    </div>
  );
}
