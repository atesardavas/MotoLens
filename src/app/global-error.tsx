"use client"; // Next.js bu dosyanın istemci bileşeni olmasını ister.

import "./globals.css";

/**
 * Yalnızca kök düzen (layout.tsx) hata verirse görünür; o durumda düzen
 * çalışmadığı için kendi <html> ve <body> öğesini yazar. Her sayfayla birlikte
 * indiğinden bileşen kullanmaz. Hata ayrıntısı bilinçli olarak gösterilmez.
 */
export default function GlobalError() {
  return (
    <html lang="tr">
      <head>
        <title>Motolens açılamadı</title>
      </head>
      <body>
        <main className="mx-auto flex min-h-dvh max-w-prose flex-col items-start justify-center gap-4 px-4 py-12">
          <h1 className="text-2xl">Motolens açılamadı</h1>
          <p>
            Uygulamada beklenmeyen bir sorun oluştu. Birkaç dakika sonra sayfayı
            yeniden aç.
          </p>
          {/* Uygulamanın kendisi bozuk olabilir; <a> sayfayı baştan yükler. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a
            href="/"
            className="bg-primary text-primary-foreground hover:bg-primary-hover inline-flex min-h-11 items-center rounded-md px-4 font-semibold"
          >
            Ana sayfayı yeniden aç
          </a>
        </main>
      </body>
    </html>
  );
}
