import type { Metadata } from "next";
import { Barlow, Barlow_Condensed } from "next/font/google";
import { connection } from "next/server";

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
  title: { default: "Motolens", template: "%s | Motolens" },
  description:
    "Motosiklet ve scooter ilan fotoğrafları için açıklamalı ön değerlendirme. Ekspertiz değildir.",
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
