import type { ReactNode } from "react";

import { PageTitle } from "./page-title";

type PublicHeroProps = {
  title: string;
  /** Giriş paragrafı ve varsa bağlantı */
  children: ReactNode;
  /** Başlığın yanındaki çizim */
  picture?: ReactNode;
};

/** Tanıtım sayfalarının koyu zeminli başlığı */
export function PublicHero({ title, children, picture }: PublicHeroProps) {
  return (
    <div className="surface-hero overflow-clip">
      <div
        className={`max-w-page mx-auto grid gap-6 px-4 pt-4 md:px-6 md:pt-10 ${
          picture ? "lg:grid-cols-2 lg:items-end lg:gap-12" : ""
        }`}
      >
        <div className="grid justify-items-start gap-4 pb-6 md:pb-14">
          <PageTitle className={picture ? "text-display" : undefined}>
            {title}
          </PageTitle>
          <div className="grid max-w-prose gap-4 text-lg">{children}</div>
        </div>
        {picture}
      </div>
    </div>
  );
}
