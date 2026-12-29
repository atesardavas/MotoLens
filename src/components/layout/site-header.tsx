import Link from "next/link";

import { headerPages } from "@/lib/public-pages";

import { Logo } from "./logo";
import { MenuLink } from "./menu-link";
import { SiteMenu } from "./site-menu";
import { ThemeToggle } from "./theme-toggle";

/** Oturumsuz sayfaların üst bölümü */
export function SiteHeader() {
  return (
    <header className="surface-hero">
      <div className="max-w-page mx-auto flex min-h-14 items-center gap-2 px-4 md:min-h-16 md:px-6">
        <Link href="/" className="mr-auto inline-flex min-h-11 items-center">
          <Logo onHero />
        </Link>
        <nav aria-label="Tanıtım" className="mr-4 hidden gap-6 lg:flex">
          {headerPages.map(({ href, label }) => (
            <MenuLink key={href} href={href} className="inline-flex">
              {label}
            </MenuLink>
          ))}
        </nav>
        <ThemeToggle
          iconOnly
          className="hidden justify-center md:inline-flex"
        />
        <nav aria-label="Hesap">
          <Link
            href="/giris"
            className="inline-flex min-h-11 items-center rounded-md px-3 font-semibold underline-offset-4 hover:underline"
          >
            Giriş yap
          </Link>
        </nav>
        <SiteMenu>
          <MenuLink href="/giris" className="inline-flex">
            Giriş yap
          </MenuLink>
          <MenuLink href="/kayit" className="inline-flex">
            Hesap oluştur
          </MenuLink>
        </SiteMenu>
      </div>
    </header>
  );
}
