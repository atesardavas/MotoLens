import type { Metadata } from "next";
import { Inter } from "next/font/google";

import "./globals.css";

// Geçici font: Türkçe karakterleri destekler. Kesin seçim FAZ-02'de yapılır.
const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Motolens", template: "%s | Motolens" },
  description:
    "Motosiklet ve scooter ilan fotoğrafları için açıklamalı ön değerlendirme. Ekspertiz değildir.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="tr" className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
