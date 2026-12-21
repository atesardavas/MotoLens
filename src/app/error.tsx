"use client"; // Next.js hata sayfalarının istemci bileşeni olmasını ister.

import Link from "next/link";

type ErrorPageProps = { error: unknown; retry: () => void };

// Hata ayrıntısı bilinçli olarak gösterilmez; iç bilgi sızdırabilir.
export default function ErrorPage({ retry }: ErrorPageProps) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-prose flex-col items-start justify-center gap-4 px-4 py-12">
      <h1 className="text-2xl font-semibold">Sayfa açılamadı</h1>
      <p>
        Beklenmeyen bir sorun oluştu. Tekrar deneyebilir veya ana sayfaya
        dönebilirsin.
      </p>
      <button
        type="button"
        onClick={() => retry()}
        className="bg-primary text-primary-foreground inline-flex min-h-11 cursor-pointer items-center rounded-md px-4 font-medium"
      >
        Tekrar dene
      </button>
      <Link href="/" className="inline-flex min-h-11 items-center underline">
        Ana sayfaya dön
      </Link>
    </main>
  );
}
