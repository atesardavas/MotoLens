"use client"; // Next.js hata sayfalarının istemci bileşeni olmasını ister.

import Link from "next/link";

import { PageTitle } from "@/components/layout/page-title";
import { Button, buttonVariants } from "@/components/ui/button";

type ErrorPageProps = { error: unknown; retry: () => void };

// Hata ayrıntısı bilinçli olarak gösterilmez; iç bilgi sızdırabilir.
export default function ErrorPage({ retry }: ErrorPageProps) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-prose flex-col items-start justify-center gap-4 px-4 py-12">
      <PageTitle>Sayfa açılamadı</PageTitle>
      <p>
        Beklenmeyen bir sorun oluştu. Tekrar deneyebilir veya ana sayfaya
        dönebilirsin.
      </p>
      <Button onClick={() => retry()}>Tekrar dene</Button>
      <Link href="/" className={buttonVariants({ variant: "ghost" })}>
        Ana sayfaya dön
      </Link>
    </main>
  );
}
