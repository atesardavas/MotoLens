import type { Metadata } from "next";
import Link from "next/link";

import { PageTitle } from "@/components/layout/page-title";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Sayfa bulunamadı" };

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-prose flex-col items-start justify-center gap-4 px-4 py-12">
      <PageTitle>Sayfa bulunamadı</PageTitle>
      <p>
        Bu adreste bir sayfa yok. Bağlantı eski veya yanlış yazılmış olabilir.
      </p>
      <Link href="/" className={buttonVariants()}>
        Ana sayfaya dön
      </Link>
    </main>
  );
}
