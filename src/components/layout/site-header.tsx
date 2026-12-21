import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

import { Logo } from "./logo";

/** Oturumsuz sayfaların üst bölümü */
export function SiteHeader() {
  return (
    <header className="bg-card border-b">
      <div className="max-w-page mx-auto flex min-h-14 items-center justify-between px-4 md:min-h-16 md:px-6">
        <Link href="/" className="inline-flex min-h-11 items-center">
          <Logo />
        </Link>
        <nav aria-label="Hesap" className="-mr-4">
          <Link href="/giris" className={buttonVariants({ variant: "ghost" })}>
            Giriş yap
          </Link>
        </nav>
      </div>
    </header>
  );
}
