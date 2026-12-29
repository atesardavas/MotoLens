import Link from "next/link";

import { Logo } from "./logo";

/** Oturumsuz sayfaların üst bölümü */
export function SiteHeader() {
  return (
    <header className="surface-hero">
      <div className="max-w-page mx-auto flex min-h-14 items-center justify-between px-4 md:min-h-16 md:px-6">
        <Link href="/" className="inline-flex min-h-11 items-center">
          <Logo onHero />
        </Link>
        <nav aria-label="Hesap" className="-mr-4">
          <Link
            href="/giris"
            className="inline-flex min-h-11 items-center rounded-md px-4 font-semibold underline-offset-4 hover:underline"
          >
            Giriş yap
          </Link>
        </nav>
      </div>
    </header>
  );
}
