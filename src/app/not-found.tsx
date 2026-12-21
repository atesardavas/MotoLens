import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Sayfa bulunamadı" };

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-prose flex-col items-start justify-center gap-4 px-4 py-12">
      <h1 className="text-2xl font-semibold">Sayfa bulunamadı</h1>
      <p>
        Bu adreste bir sayfa yok. Bağlantı eski veya yanlış yazılmış olabilir.
      </p>
      <Link
        href="/"
        className="bg-primary text-primary-foreground inline-flex min-h-11 items-center rounded-md px-4 font-medium"
      >
        Ana sayfaya dön
      </Link>
    </main>
  );
}
