import type { Metadata, Viewport } from "next";
import { Barlow, Barlow_Condensed } from "next/font/google";
import { connection } from "next/server";

import { APP_DESCRIPTION, APP_NAME, BRAND_COLORS } from "@/lib/brand";

import "./globals.css";

// Yol tabelası ve plaka yazılarından esinlenen aile. latin-ext: ğ, ş, İ, ₺.
const barlow = Barlow({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "600"],
  variable: "--font-barlow",
  display: "swap",
});

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin", "latin-ext"],
  weight: "600",
  variable: "--font-barlow-condensed",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: APP_NAME, template: `%s | ${APP_NAME}` },
  description: APP_DESCRIPTION,
  appleWebApp: { title: APP_NAME },
};

// Telefonun durum çubuğu, üst menünün zeminiyle aynı renktedir.
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: BRAND_COLORS.headerLight },
    { media: "(prefers-color-scheme: dark)", color: BRAND_COLORS.headerDark },
  ],
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // CSP nonce'u her istekte değişir; bu yüzden hiçbir sayfa derlemede hazırlanmaz (K-19).
  await connection();

  return (
    <html
      lang="tr"
      className={`${barlow.variable} ${barlowCondensed.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
