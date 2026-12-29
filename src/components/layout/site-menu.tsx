import { Menu, X } from "lucide-react";
import type { ReactNode } from "react";

import { publicPages } from "@/lib/public-pages";

import { MenuLink } from "./menu-link";
import { ThemeToggle } from "./theme-toggle";

const MENU_ID = "site-menusu";

type SiteMenuProps = {
  /** Hesap bağlantıları veya çıkış formu */
  children: ReactNode;
};

/**
 * Üç çizgi menü. Açma, Esc ile kapanma, dışına dokununca kapanma ve focus'un düğmeye
 * dönmesi tarayıcının popover özelliğinden gelir; JavaScript inmeden de açılır.
 */
export function SiteMenu({ children }: SiteMenuProps) {
  return (
    <>
      <button
        type="button"
        popoverTarget={MENU_ID}
        className="-mr-3 inline-grid size-11 place-items-center rounded-md"
      >
        <Menu aria-hidden className="size-6" />
        <span className="sr-only">Menü</span>
      </button>
      <nav
        id={MENU_ID}
        popover="auto"
        aria-label="Site menüsü"
        className="site-menu bg-background text-foreground backdrop:bg-overlay/60 shadow-overlay m-0 ml-auto h-dvh max-h-none w-80 max-w-full overflow-y-auto px-6 py-2"
      >
        <button
          type="button"
          popoverTarget={MENU_ID}
          popoverTargetAction="hide"
          className="-mr-3 ml-auto grid size-11 place-items-center rounded-md"
        >
          <X aria-hidden className="size-6" />
          <span className="sr-only">Menüyü kapat</span>
        </button>
        <ul className="grid py-2">
          {publicPages.map(({ href, label }) => (
            <li key={href}>
              <MenuLink
                href={href}
                className="font-heading flex min-h-13 text-xl font-bold tracking-tight"
              >
                {label}
              </MenuLink>
            </li>
          ))}
        </ul>
        <div className="grid justify-items-start gap-1 border-t py-3">
          <ThemeToggle className="inline-flex" />
          {children}
        </div>
      </nav>
    </>
  );
}
