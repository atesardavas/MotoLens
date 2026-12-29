import type { Metadata } from "next";
import Link from "next/link";

import { MotorcycleArrival } from "@/components/layout/motorcycle-drawing";
import { PageTitle } from "@/components/layout/page-title";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Sayfa bulunamadı" };

export default function NotFound() {
  return (
    <main className="stage mx-auto flex min-h-dvh max-w-prose flex-col items-start justify-center gap-4 px-4 py-12">
      <div className="surface-hero w-full overflow-clip rounded-lg pt-4">
        <MotorcycleArrival />
      </div>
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
