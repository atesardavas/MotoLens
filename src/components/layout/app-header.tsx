import { ClipboardList, House, UserRound } from "lucide-react";
import Link from "next/link";

import { Logo } from "./logo";
import { NavLink } from "./nav-link";

/**
 * Oturum açmış kullanıcının menüsü. Tek <nav>: mobilde başparmağa yakın alt
 * çubuk, 768 px'ten itibaren üst menü. "Motosikletler" FAZ-05'te eklenir.
 */
export function AppHeader() {
  return (
    <header className="bg-card border-b">
      <div className="max-w-page mx-auto flex min-h-14 items-center justify-between px-4 md:min-h-16 md:px-6">
        <Link href="/panel" className="inline-flex min-h-11 items-center">
          <Logo />
        </Link>
        <nav
          aria-label="Ana menü"
          className="bg-card fixed inset-x-0 bottom-0 z-10 border-t md:static md:-mr-4 md:border-t-0"
        >
          <ul className="grid grid-cols-3 md:flex">
            <li>
              <NavLink href="/panel">
                <House aria-hidden className="size-5" />
                Panel
              </NavLink>
            </li>
            <li>
              <NavLink href="/analizler">
                <ClipboardList aria-hidden className="size-5" />
                Analizler
              </NavLink>
            </li>
            <li>
              <NavLink href="/profil">
                <UserRound aria-hidden className="size-5" />
                Profil
              </NavLink>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
