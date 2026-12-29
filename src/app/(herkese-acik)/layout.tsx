import type { Viewport } from "next";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { SkipLink } from "@/components/layout/skip-link";
import { BRAND_COLORS } from "@/lib/brand";
import { readTheme } from "@/lib/server/theme";
import { getThemeColor } from "@/lib/theme";

// Üst menü koyu zeminlidir; telefonun durum çubuğu onunla birleşir.
export async function generateViewport(): Promise<Viewport> {
  return {
    themeColor: getThemeColor(
      await readTheme(),
      BRAND_COLORS.heroLight,
      BRAND_COLORS.heroDark,
    ),
  };
}

export default function PublicLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SkipLink />
      <SiteHeader />
      <main id="icerik" tabIndex={-1} className="grow outline-none">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
