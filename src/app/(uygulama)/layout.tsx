import type { Metadata } from "next";

import { AppHeader } from "@/components/layout/app-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { SkipLink } from "@/components/layout/skip-link";

// Kişisel ekranlar arama motorlarında listelenmez.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SkipLink />
      <AppHeader />
      {/* min-h-svh: alt bilgi hep ilk ekranın altında başlar. Yükleniyor iskeletinin
          boyu içerikten farklı olsa da görünen hiçbir şey kaymaz (CLS). */}
      <main
        id="icerik"
        tabIndex={-1}
        className="stage max-w-page mx-auto min-h-svh w-full grow px-4 pt-4 pb-10 outline-none md:px-6 md:pt-6 md:pb-16"
      >
        {children}
      </main>
      {/* Alt boşluk: mobildeki sabit menü son satırı kapatmasın. */}
      <SiteFooter className="pb-15 md:pb-0" />
    </div>
  );
}
