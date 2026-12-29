import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { connection } from "next/server";

import { APP_DESCRIPTION, APP_NAME, BRAND_COLORS } from "@/lib/brand";
import { readTheme } from "@/lib/server/theme";
import { getThemeColor } from "@/lib/theme";

import "./globals.css";

// Tek değişken dosya: kalınlık ve genişlik (başlıklar geniş kesim). latin-ext: ğ, ş, İ, ₺.
const archivo = Archivo({
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: APP_NAME, template: `%s | ${APP_NAME}` },
  description: APP_DESCRIPTION,
  appleWebApp: { title: APP_NAME },
};

// Telefonun durum çubuğu, üst menünün zeminiyle aynı renktedir.
export async function generateViewport(): Promise<Viewport> {
  return {
    themeColor: getThemeColor(
      await readTheme(),
      BRAND_COLORS.headerLight,
      BRAND_COLORS.headerDark,
    ),
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // CSP nonce'u her istekte değişir; bu yüzden hiçbir sayfa derlemede hazırlanmaz (K-19).
  await connection();

  return (
    <html
      lang="tr"
      // Sunucu yazar: sayfa ilk boyamada doğru temadadır, ek script gerekmez (K-67).
      data-theme={await readTheme()}
      className={archivo.variable}
      // Yumuşak kaydırma yalnızca sayfa içi bağlantıda; sayfa değişince Next.js kapatır.
      data-scroll-behavior="smooth"
    >
      <body>{children}</body>
    </html>
  );
}
